# Founder stories

Short, honest stories from people building startups: the problem they work on, what they tried, and where they are now. They are published on the [For you page](https://leake.vercel.app/for-you).

## Add your story

1. Copy [`_template.md`](_template.md) to `content/stories/<your-startup>.md`. Use lowercase letters, digits and hyphens in the file name; it becomes the page address.
2. Fill in every field at the top and write the four short sections. 300 to 700 words reads well.
3. Open a pull request titled `Story: <your startup>`. A curator reviews it within a week.

You can also open a [story issue](https://github.com/Yonas143/leake/issues/new?template=story.yml) and a curator will help you turn it into a file.

## Fields

| Field | Required | What it holds |
| --- | --- | --- |
| `company` | yes | The startup's name |
| `title` | yes | One line about the journey |
| `people` | no | Names of the people telling the story, comma separated |
| `github` | no | Their GitHub handles, comma separated; their avatars are shown |
| `city` | no | City or region, never a street address |
| `stage` | yes | One of `Idea`, `Building`, `Pilot`, `Launched`, `Revenue`, `Paused` |
| `solving` | yes | The problem in one sentence |
| `tried` | no | What you tried and changed, in one sentence |
| `now` | yes | Where you are today, in one sentence |
| `website` | no | One `https://` link |
| `updated` | yes | The date you last checked the story, `YYYY-MM-DD` |

## Rules

- Write about your own startup, or with written permission from its founders.
- Only facts you can stand behind. No invented users, revenue, investors or quotes.
- No phone numbers, personal email addresses, home addresses or ID numbers. Stories are public forever in git history.
- No fundraising asks or investment offers: Leake arranges no investment.
- Update your story when your stage changes, and change `updated`. Curators may mark a story `Paused` after a year without an update, and remove one on its founders' request.

The [code of conduct](../../CODE_OF_CONDUCT.md) applies to every story and review.

Curators: use the [review checklist](../CURATING.md) before approving a story, update or removal.
