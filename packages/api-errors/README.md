# Waste Movement API Errors

API errors for the Waste Movement services. It holds the HTTP status codes, the error types, and a Hapi plugin that formats an error response as RFC 9457 problem details. It has no dependencies.

## Installation

```bash
npm install @defra/waste-movement-api-errors
```

The package is ESM only. A service whose Jest config lists the packages to transform adds this name to that list. A service whose `.npmrc` sets `min-release-age` adds `min-release-age-exclude[]=@defra/waste-movement-api-errors` to take a version younger than that age.

## Development

This package lives in [waste-movement-utils](https://github.com/DEFRA/waste-movement-utils) under `packages/api-errors`. It is tested with that repository's own commands, which the README there lists.

`@defra/waste-movement-utils` depends on this package at an exact version and re-exports it. The repository's npm workspaces link this folder into `node_modules`, so the library's tests run against the code here. A change here also needs the library's pin moved to the new version, and the merge publishes this package before the library.

A pull request that changes this package gives it a new version in its `package.json`. The merge publishes that version, provided the name is already on npm. A Defra npm org admin publishes a new name the first time and sets its trusted publisher.

## Licence

Open Government Licence v3. The [repository README](https://github.com/DEFRA/waste-movement-utils#licence) has the licence statement and the attribution to cite.
