import os
import json
from datetime import datetime, timedelta
from github import Github

token = os.environ['GITHUB_TOKEN']
g = Github(token)
repo = g.get_repo("Happy-Factory/memo-app")

since = datetime.now(timezone.utc) - timedelta(days=30)
pulls = repo.get_pulls(state='closed', sort='updated', direction='desc')

metrics = []
for pr in pulls:
    if pr.merged_at and pr.merged_at > since:
        reviews = pr.get_reviews()
        first_review = next(
            (r for r in reviews if r.state != 'COMMENTED'),
            None
        )
        time_to_first_review = None
        if first_review:
            delta = first_review.submitted_at - pr.created_at
            time_to_first_review = delta.total_seconds() / 3600

            comments = pr.get_review_comments().totalCount
            
            metrics.append({
                'pr_numer': pr.number,
                'title': pr.title,
                'time_to_first_review_hours': time_to_first_review,
                'time_to_merge_hours': (
                    pr.merged_at - pr.created_at
                ).total_seconds() / 3600,
                'comment_count': comments,
                'changed_files': pr.changed_files,
                'additions': pr.additions,
                'deletions': pr.deletions,
            })

avg_first_review = sum(
    m['time_to_first_review_houre']
    for m in metrics
    if m['time_to_first_review_hours']
) / len(metrics)

print(f"初回レビューまでの平均時間：{avg_first_review:.1f}時間")
print(f"PRあたりの平均コメント数：{sum(m['comment_count'] for m in metrics) / len(metrics):.1f}件")
    