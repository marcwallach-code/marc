# CLAUDE.md - AI Assistant Guide

> This file provides context and guidelines for AI assistants working with this codebase.

## Project Overview

This is a newly initialized repository. Update this section with:
- Project name and purpose
- Target audience/users
- Key features and capabilities

## Repository Structure

```
marc/
├── CLAUDE.md          # AI assistant guidelines (this file)
└── (additional directories and files to be added)
```

*Update this structure diagram as the project grows.*

## Technology Stack

*Document the technologies used as they are added:*
- Language(s):
- Framework(s):
- Database(s):
- Build tools:
- Testing framework(s):

## Development Setup

### Prerequisites

*List required software and versions:*
```bash
# Example:
# node >= 18.0.0
# npm >= 9.0.0
```

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd marc

# Install dependencies (update when package manager is chosen)
# npm install
# yarn install
# pip install -r requirements.txt
```

### Running the Project

```bash
# Development mode
# npm run dev

# Production build
# npm run build

# Start server
# npm start
```

## Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run test` | Run test suite |
| `npm run lint` | Run linter |
| `npm run format` | Format code |

*Update this table as scripts are added to package.json*

## Testing

### Running Tests

```bash
# Run all tests
# npm test

# Run tests in watch mode
# npm run test:watch

# Run tests with coverage
# npm run test:coverage
```

### Test Structure

*Document test file locations and naming conventions:*
- Unit tests: `src/**/*.test.ts` or `tests/unit/`
- Integration tests: `tests/integration/`
- E2E tests: `tests/e2e/`

## Code Conventions

### File Naming

- Use kebab-case for file names: `my-component.ts`
- Test files: `my-component.test.ts` or `my-component.spec.ts`
- Type definition files: `types.ts` or `*.d.ts`

### Code Style

*Document style guide and formatting rules:*
- Indentation: 2 spaces (or 4 spaces, or tabs)
- Quotes: single quotes (or double quotes)
- Semicolons: required (or omitted)
- Line length: 100 characters max

### Git Conventions

#### Branch Naming

- Feature branches: `feature/<description>`
- Bug fixes: `fix/<description>`
- Refactoring: `refactor/<description>`
- Documentation: `docs/<description>`

#### Commit Messages

Follow conventional commits format:
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Examples:
```
feat(auth): add user login functionality
fix(api): handle null response from server
docs(readme): update installation instructions
```

## Architecture

*Document key architectural decisions and patterns:*

### Directory Purpose

| Directory | Purpose |
|-----------|---------|
| `src/` | Source code |
| `src/components/` | UI components |
| `src/utils/` | Utility functions |
| `src/types/` | TypeScript types |
| `tests/` | Test files |
| `docs/` | Documentation |

### Key Patterns

*Document design patterns used in this project:*
- State management approach
- API client patterns
- Error handling strategy
- Logging conventions

## Environment Variables

*List required environment variables:*

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | No | `development` |
| `API_URL` | Backend API URL | Yes | - |
| `DEBUG` | Enable debug mode | No | `false` |

## API Reference

*Document key APIs and endpoints:*

### Internal APIs

*Functions/modules that are commonly used:*

### External APIs

*Third-party services integrated:*

## Troubleshooting

### Common Issues

**Issue**: Build fails with error X
**Solution**: Try clearing node_modules and reinstalling

**Issue**: Tests timeout
**Solution**: Check database connection settings

## AI Assistant Guidelines

### When Making Changes

1. **Read before writing**: Always read relevant files before making modifications
2. **Preserve patterns**: Follow existing code patterns and conventions
3. **Test your changes**: Run tests after making modifications
4. **Keep commits focused**: One logical change per commit
5. **Update documentation**: Keep this file and other docs current

### Important Files to Know

*List critical files an AI assistant should be aware of:*
- Configuration: `package.json`, `tsconfig.json`, etc.
- Entry points: `src/index.ts`, `src/main.ts`, etc.
- Types: `src/types/`, `types.d.ts`

### Areas Requiring Caution

*Document sensitive areas that need extra care:*
- Authentication/security code
- Database migrations
- Payment processing
- User data handling

### Code Review Checklist

Before committing changes, verify:
- [ ] Code follows project conventions
- [ ] Tests pass
- [ ] No linting errors
- [ ] No hardcoded secrets or credentials
- [ ] Error handling is appropriate
- [ ] Documentation is updated if needed

---

*Last updated: 2026-01-20*
*Update this file as the project evolves.*
