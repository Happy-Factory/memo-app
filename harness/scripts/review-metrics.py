"""直近30日にマージされたPRから、レビューの状況を集計して表示する。"""

import os
from datetime import UTC, datetime, timedelta

from github import Auth, Github
from github.PullRequest import PullRequest

REPOSITORY = "Happy-Factory/memo-app"
PERIOD_DAYS = 30


def hours_between(start: datetime, end: datetime) -> float:
    return (end - start).total_seconds() / 3600


def collect_metrics(pr: PullRequest, merged_at: datetime) -> dict:
    # コメントだけのレビューは数えず、ApproveかRequest Changesが付いた時点を初回とする
    first_review = next(
        (r for r in pr.get_reviews() if r.state != "COMMENTED"),
        None,
    )
    return {
        "pr_number": pr.number,
        "title": pr.title,
        "time_to_first_review_hours": (
            hours_between(pr.created_at, first_review.submitted_at)
            if first_review
            else None
        ),
        "time_to_merge_hours": hours_between(pr.created_at, merged_at),
        "comment_count": pr.get_review_comments().totalCount,
        "changed_files": pr.changed_files,
        "additions": pr.additions,
        "deletions": pr.deletions,
    }


def main() -> None:
    github = Github(auth=Auth.Token(os.environ["GITHUB_TOKEN"]))
    repo = github.get_repo(REPOSITORY)
    since = datetime.now(UTC) - timedelta(days=PERIOD_DAYS)

    metrics = []
    for pr in repo.get_pulls(state="closed", sort="updated", direction="desc"):
        # 更新日の新しい順なので、期間より古いPRが出たら残りは調べなくてよい
        # （更新日が取れないPRで打ち切ると残りが漏れるため、その場合は続ける）
        if pr.updated_at and pr.updated_at < since:
            break
        if pr.merged_at and pr.merged_at > since:
            metrics.append(collect_metrics(pr, pr.merged_at))

    print(f"対象のPR：{len(metrics)}件（直近{PERIOD_DAYS}日にマージ）")
    if not metrics:
        return

    # レビューのないPRを0時間と数えると平均が短く出るため、平均の対象から除く
    review_hours = [
        m["time_to_first_review_hours"]
        for m in metrics
        if m["time_to_first_review_hours"] is not None
    ]
    if review_hours:
        average = sum(review_hours) / len(review_hours)
        print(f"初回レビューまでの平均時間：{average:.1f}時間（{len(review_hours)}件）")
    else:
        print("初回レビューまでの平均時間：レビューされたPRなし")

    average_comments = sum(m["comment_count"] for m in metrics) / len(metrics)
    print(f"PRあたりの平均コメント数：{average_comments:.1f}件")


if __name__ == "__main__":
    main()
