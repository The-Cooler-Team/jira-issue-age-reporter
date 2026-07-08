---
name: jira-forge
description: Use this skill when the user is building or modifying an Atlassian Forge app that interacts with Jira Cloud. Trigger when the task involves Jira REST API calls, issue queries (JQL), project/board/sprint operations, or Forge resolver functions that fetch data from Jira. This skill contains Jira Cloud Platform REST API documentation and Forge-specific patterns for authenticated API access. Do NOT trigger for general React questions, non-Jira Atlassian products, or tasks that don't involve the Jira API or Forge platform.
---

## Overview

This app is a Jira issue panel built on Atlassian Forge (UI Kit 2) that displays issue age information. It uses `render: native` with `@forge/react` components on the frontend and `@forge/resolver` on the backend.

## Project Structure

- `manifest.yml` - Forge app manifest defining modules, scopes, and resources
- `src/frontend/index.jsx` - Frontend UI built with `@forge/react` components
- `src/resolvers/index.js` - Backend resolver functions called via `invoke()` from the frontend

## Jira Cloud REST API

### Authentication in Forge

Forge apps use the `@forge/api` package to make authenticated requests to Jira. Use `api.asUser()` for user-context requests (preferred) or `api.asApp()` for app-context requests (requires manual permission checks).

```js
import api, { route } from '@forge/api';

// Preferred: makes request as the current user
const response = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}`);
const data = await response.json();

// App context: requires manual authorization checks
const response = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`);
```

Alternatively, use `requestJira` from `@forge/bridge` on the frontend to call the Jira REST API directly without a resolver:

```js
import { requestJira } from '@forge/bridge';

const response = await requestJira(`/rest/api/3/issue/${issueKey}`);
const data = await response.json();
```

### Common Endpoints

#### Get Issue Details
```
GET /rest/api/3/issue/{issueIdOrKey}
```
Returns issue fields including `created`, `updated`, `status`, `summary`, `assignee`, `reporter`, etc. Use the `fields` query parameter to limit returned fields: `/rest/api/3/issue/{key}?fields=created,summary,status`

#### Search Issues (JQL)
```
POST /rest/api/3/search/jql
Body: { "jql": "project = PROJ AND status = Open", "fields": ["summary", "created", "status"], "maxResults": 50 }
```

#### Get Issue Changelog
```
GET /rest/api/3/issue/{issueIdOrKey}/changelog
```
Returns the history of changes to an issue, useful for tracking when status transitions occurred.

### Required Scopes

- `read:jira-work` - Read Jira project and issue data, search for issues using JQL, and more
- `write:jira-work` - Create and edit issues, including adding comments and managing worklogs
- `read:jira-user` - Read Jira user information

Only add scopes that are strictly needed. After adding new scopes to `manifest.yml`, redeploy AND reinstall the app.

## Forge Resolver Patterns

### Defining Resolvers
```js
import Resolver from '@forge/resolver';

const resolver = new Resolver();

resolver.define('functionName', async (req) => {
  // req.payload contains arguments passed from invoke()
  // req.context contains Forge context (accountId, siteUrl, etc.)
  const { issueKey } = req.payload;
  const { accountId } = req.context;
  return { /* data to send to frontend */ };
});

export const handler = resolver.getDefinitions();
```

### Calling Resolvers from Frontend
```js
import { invoke } from '@forge/bridge';

const data = await invoke('functionName', { issueKey: 'PROJ-123' });
```

### Accessing Issue Context

The current issue context is available in resolver functions via `req.context` and on the frontend via `@forge/bridge`:

```js
// Frontend
import { view } from '@forge/bridge';
const context = await view.getContext();
const issueKey = context.extension.issue.key;
const issueId = context.extension.issue.id;

// Resolver
resolver.define('getIssueAge', async (req) => {
  const issueId = req.context.extension.issue.id;
  const issueKey = req.context.extension.issue.key;
});
```

## UI Kit 2 Components

Only use components from `@forge/react`. Common components for this app:

- `Text` - Render text content
- `Heading` - Section headings
- `Badge` - Status indicators
- `Lozenge` - Status labels (e.g., "NEW", "OLD")
- `DynamicTable` - Tabular data display (NOT "Table")
- `Spinner` - Loading states
- `SectionMessage` - Info/warning/error messages
- `Stack`, `Inline`, `Box` - Layout components
- `Strong`, `Em` - Text emphasis

Do NOT use HTML elements (`<div>`, `<span>`, etc.) or third-party React components.