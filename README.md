# Leake

Open-source matchmaking for startups, investors, and in-kind contributors.

Leake connects startup needs with capital, equipment, workspace, software development, professional services, and mentorship.

[Join the waitlist](https://github.com/Yonas143/leake/issues/new?template=waitlist.yml) · [Join the team](https://github.com/Yonas143/leake/issues/new?template=join-team.yml)

Both forms use public GitHub issues and require a GitHub account. Share public handles only. Waitlist entries record interest; team submissions do not promise employment, compensation, equity, or access. Follow your issue for replies and updates.

## Website and database integration

**Production: https://leake.vercel.app/**

Requires Node.js 22 or newer.

The landing page is maintained in `site/`. Next.js serves it alongside cookie-based Supabase authentication, private member submissions at `/account`, and a role-protected admin inbox at `/admin`.

```sh
npm ci
cp .env.example .env.local
# Set your Supabase project URL and publishable key in .env.local.
npm run dev
npm test
npm run build
```

See [Supabase setup and admin access](docs/supabase-setup.md) before enabling private submissions. Applying the migration, configuring Auth redirect URLs, and granting your admin account are required. Source code alone does not prove the remote database is configured.

Vercel uses the tracked `vercel.json`. No service-role key is used by the app. Public GitHub forms continue to be available as an alternative and existing issues are not automatically imported.

The visual direction is inspired by [Ethiack](https://ethiack.com/), with original Leake content and graphics. No Ethiack source code, brand assets, or claims are included.

## Current status

Leake has a matching demo and public contribution forms. The Supabase implementation adds authentication and private submissions once the project owner completes the database and Auth setup. Full startup/investor profiles and introductions remain planned.

## Product documentation

[Technical requirements and technology stack](docs/technical-requirements.md) maps each framework and service to its role, data, and setup status.

Read the [product brief](docs/product-brief.md), [pain points](docs/pain-points.md), [feature roadmap](docs/feature-roadmap.md), and [illustrative case studies and alternatives](docs/case-studies.md). The public [Why Leake page](https://leake.vercel.app/why-leake) explains the purpose and work ahead.

## Product roadmap

- Registration and startup, investor, and contributor profiles.
- Search and matches based on needs, sector, stage, and contribution type.
- In-kind offers with quantities, availability, location, indicative value, and proposed terms.
- Introduction requests with consent from both participants.
- Startup issue boards for needs, tasks, and proposed features.
- Pull requests for proposed contributions, with discussion and owner review.
- GitHub integration as a separate option; platform proposals must not imply merged code or committed investment.

Match scores currently measure tag coverage only. They do not assess investment suitability or create agreements. Examples are fictional.

## Contribute

[Open an issue](https://github.com/Yonas143/leake/issues) to propose a feature or report a bug. Fork the repository and submit a pull request to contribute code. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).

## Community and progress

- [Product timeline](https://leake.vercel.app/#timeline)
- [Report an issue](https://github.com/Yonas143/leake/issues/new?template=bug-report.yml)
- [Request a feature](https://github.com/Yonas143/leake/issues/new?template=feature-request.yml)
- [Become a partner](https://github.com/Yonas143/leake/issues/new?template=partner.yml)

GitHub issues are public. Partnership interest creates no agreement or commitment. Timeline entries are maintained in `site/index.html`; link shipped milestones to commits and keep planned items separate. Vercel is connected to this repository's `main` branch.
