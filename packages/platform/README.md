# Waste Movement Platform

Service plumbing for the Waste Movement services: what each of their Hapi services needs to run. Validation stays in `@defra/waste-movement-utils`, and the codes it checks against in `@defra/waste-movement-reference-data`. This package holds:

- the basic-auth plugin
- `formatErrorToRFC9457Response`, the plugin that writes error responses as RFC 9457 problem details, with `HTTP_STATUS`, the status codes, and `ERROR_TYPE`, the error types a response names
- the env-var helper and the backoff options
- the metric names and their OpenSearch logging helper, and the audit logger types
- `createTestMongoDb`, a MongoDB helper for tests that takes `MongoClient` and `MongoMemoryReplSet` from its caller rather than importing them

Its one dependency is `@hapi/basic`.

## Installation

```bash
npm install @defra/waste-movement-platform
```

The package is ESM only. A service whose Jest config lists the packages to transform adds this name to that list. A service whose `.npmrc` sets `min-release-age` adds `min-release-age-exclude[]=@defra/waste-movement-platform` to take a version younger than that age.

## Development

This package lives in [waste-movement-utils](https://github.com/DEFRA/waste-movement-utils) under `packages/platform`. It is tested with that repository's own commands, which the README there lists.

`@defra/waste-movement-utils` depends on this package at an exact version and re-exports it. The repository's npm workspaces link this folder into `node_modules`, so the library's tests run against the code here. A change here also needs the library's pin moved to the new version, and the merge publishes this package before the library.

A pull request that changes this package gives it a new version in its `package.json`. The merge publishes that version, provided the name is already on npm. A Defra npm org admin publishes a new name the first time and sets its trusted publisher.

## Licence

Open Government Licence v3. The [repository README](https://github.com/DEFRA/waste-movement-utils#licence) has the licence statement and the attribution to cite.
