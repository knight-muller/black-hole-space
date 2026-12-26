import html
import json
import os
import re
import shutil
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DESTINATION = ROOT / "_site"
CATEGORIES = {"COMMUNITY_POSTS": "show-and-tell", "TECH_DOCUMENTS": "announcements"}
QUERY = """
query($owner: String!, $name: String!, $category: ID, $after: String) {
  repository(owner: $owner, name: $name) {
    discussionCategories(first: 25) { nodes { id slug } }
    discussions(first: 50, after: $after, categoryId: $category,
                orderBy: {field: CREATED_AT, direction: DESC}) {
      pageInfo { hasNextPage endCursor }
      nodes { number title bodyText createdAt author { login } category { slug } }
    }
  }
}
"""


def github_query(token, owner, repo, **variables):
    data = json.dumps({"query": QUERY, "variables": {"owner": owner, "name": repo, **variables}}).encode()
    request = urllib.request.Request(
        "https://api.github.com/graphql", data=data,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json",
                 "User-Agent": "BlackHoleSpace-Pages"}
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                result = json.load(response)
            break
        except urllib.error.HTTPError as error:
            if error.code not in (429, 502, 503, 504) or attempt == 3:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == 3:
                raise
        time.sleep(2 ** attempt)

    if result.get("errors") or not result.get("data", {}).get("repository"):
        raise RuntimeError(result.get("errors") or "Repository not found")
    return result["data"]["repository"]


def collect_posts(token, owner, repo):
    initial = github_query(token, owner, repo)
    categories = {entry["slug"]: entry["id"] for entry in initial["discussionCategories"]["nodes"]}
    feeds = {}
    for key, slug in CATEGORIES.items():
        if slug not in categories:
            raise RuntimeError(f"Missing Discussion category {slug}")
        nodes = []
        after = None
        while True:
            page = github_query(token, owner, repo, category=categories[slug], after=after)["discussions"]
            nodes.extend(page["nodes"])
            if not page["pageInfo"]["hasNextPage"]:
                break
            after = page["pageInfo"]["endCursor"]
        feeds[key] = nodes
    return feeds


def render_posts(posts, repository_url, community):
    if not posts:
        return '<p class="discussion-empty">广场还没有项目。</p>' if community else ""

    cards = []
    for post in posts:
        number = int(post["number"])
        title = html.escape(post["title"])
        author = html.escape((post["author"] or {}).get("login", "已注销用户"))
        date = html.escape(post["createdAt"][:10])
        body = html.escape(post["bodyText"], quote=False)
        url = f"{repository_url}/discussions/{number}"
        action = "去 GitHub 点赞" if community else "在 GitHub 查看"
        cards.append(
            f'<article class="discussion-card" id="post-{number}">'
            f'<h3>{title}</h3><p class="discussion-meta">{author} · <time datetime="{date}">{date}</time></p>'
            f'<details><summary>展开正文</summary><div class="discussion-body">{body}</div></details>'
            f'<a class="text-link" href="{url}">{action}</a></article>'
        )
    return "".join(cards)


def build():
    repository = os.environ.get("GITHUB_REPOSITORY", "knight-muller/black-hole-space")
    if not re.fullmatch(r"[A-Za-z0-9-]+/[A-Za-z0-9_.-]+", repository):
        raise ValueError("Invalid GitHub repository")
    repo_url = f"https://github.com/{repository}"
    feeds = collect_posts(os.environ["BLACK_HOLE_DISCUSSIONS_TOKEN"], *repository.split("/"))
    page = (ROOT / "index.html").read_text(encoding="utf-8-sig")
    content = {
        key: render_posts(posts, repo_url, key == "COMMUNITY_POSTS")
        for key, posts in feeds.items()
    }
    page = re.sub(r"<!-- (COMMUNITY_POSTS|TECH_DOCUMENTS) -->", lambda match: content[match[1]], page)
    DESTINATION.mkdir(exist_ok=True)
    shutil.copytree(ROOT / "mirror", DESTINATION, dirs_exist_ok=True)
    (DESTINATION / "discussions.html").write_text(page, encoding="utf-8")
    shutil.copy2(ROOT / "styles.css", DESTINATION)
    shutil.copytree(ROOT / "assets", DESTINATION / "assets", dirs_exist_ok=True)
    print(f"Published {len(feeds['COMMUNITY_POSTS'])} projects and {len(feeds['TECH_DOCUMENTS'])} new technical documents")


if __name__ == "__main__":
    build()
