# Security Policy

## Supported versions

Only the latest release is supported. Fixes ship in a new tagged release rather than as patches to older versions.

| Version | Supported |
|---|---|
| Latest release (currently 2.1.0) | Yes |
| Older releases | No |

## Reporting a vulnerability

Please do not open a public issue, pull request, or discussion for a security problem.

Use GitHub's private vulnerability reporting on this repository:

1. Go to the [Security tab](https://github.com/mic1on/xpath-helper-plus/security) and choose **Report a vulnerability**.
2. Describe the issue, the affected version, the browser version, and the steps or proof of concept needed to reproduce it.
3. If the private report form is unavailable, contact the maintainer through the email address listed on their [GitHub profile](https://github.com/mic1on) instead of posting publicly.

Please include enough detail to reproduce: the page or HTML involved, the XPath or picker action that triggers it, and any console output.

## What to expect

- Acknowledgement of the report, usually within a few days.
- An assessment of severity and affected versions, and a coordination plan for the fix and disclosure.
- Credit in the release notes if you would like it.

Please give a reasonable window to ship a fix before disclosing the issue publicly.

## Scope

This project is a browser extension, so reports about the following are in scope:

- XPath generation or evaluation that executes script, escapes the inspected page's origin, or reads data it should not.
- Content-script or message-passing issues that let a page influence the Side Panel beyond its own tab/frame, or that break the intended tab/frame isolation.
- Permission or manifest changes that widen access beyond `activeTab` and `sidePanel`.
- Vulnerabilities in the build or release pipeline that could affect a published artifact.

Issues in third-party dependencies should be reported upstream as well; tell us if this extension needs to react to them.
