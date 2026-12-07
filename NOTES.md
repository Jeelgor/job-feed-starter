## What broke
- `min_years()` picked the last number (`nums[-1]`) instead of the smallest, which dropped "0-2 yrs" and "1-3 years" fresher jobs.
- `normalize_city()` and `dedupe()` were case-sensitive, so "Bangalore" missed the alias map and casing duplicates slipped past.
## What I changed
- Fixed `jobfeed/feed.py` to take the lowest number in `min_years()`, lowercase before alias lookup in `normalize_city()`, and normalize keys in `dedupe()`.
- Built the Frontend track in React + Tailwind with a mobile-first fresher job feed, city dropdown, and role/company search box.
## What I threw away
- Threw away my first `experience == 'Fresher'` check and flex row layout in React since they missed valid fresher posts and overflowed on mobile.
- Filtered out duplicates and 2+ year jobs from the feed, and skipped the Backend track to focus on Frontend.
