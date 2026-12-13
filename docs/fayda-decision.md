# Fayda sign-in decision

13 December 2026. Decision: defer production integration. Keep the disabled “planned” control. Resource requests and public interest do not require national identity proof; public forms remain usable without sign-in.

The official [Fayda authentication page](https://www.id.et/authentication) describes OAuth/OIDC through eSignet and directs organizations to the [partner portal](https://partner.fayda.et/) for onboarding review and credential/certificate management. The [official integration documentation](https://partner.fayda.et/docs) covers authorization, token exchange and client assertions. These establish an approval route, not approval of Leake. Exact permitted claims and production settings must come from an approved relying-party configuration.

If the owner later proceeds:

1. Register the operating organization through the partner portal and complete its requested review. Confirm the lawful purpose, approval requirements, environment, relying-party terms and support route. Do not submit applications or accept third-party terms without owner authority.
2. Obtain approved sandbox credentials and registered HTTPS callbacks. Verify discovery, signing keys, required client authentication/certificates, supported scopes/claims and consent experience against the current official integration guide. Keep private keys and client assertions server-side.
3. Request the minimum identity signal: an opaque provider subject for account linking, rather than full demographic/KYC claims. Confirm that this minimal flow is supported; if excessive claims are mandatory, reconsider the integration before collecting them. Do not request address, birth date, gender, biometrics, identity documents or national-ID numbers for ordinary hub matching. Never store ID scans or tokens in public profiles/logs.
4. Implement an authorization-code flow using a maintained OIDC client with state/nonce, appropriate PKCE support, validated issuer/audience/signature/expiry and replay protection. Confirm the exact client-authentication method with Fayda; do not invent production endpoints or copy credentials from demo projects.
5. Link to an existing Leake account only after the person authenticates that account and explicitly approves linking. Never merge accounts solely by a display name or returned email. Keep ordinary account access available and provide unlinking and recovery.
6. Test cancellation, denied consent, expired/replayed codes, wrong issuer/audience, unavailable provider, logout and deletion using sandbox identities. Publish the approved purpose, claims and retention before enabling the control. Ask for expert privacy review if any additional personal information is required.

No application was submitted, no identity data was collected, and no production credentials, approval or connectivity is claimed by this decision. A future integration is separate work after approval; this closes research scope only.
