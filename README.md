![Applaudo logo](resources/applaudo.png)

# MROH Revenue Forecast System

## Major Technologies Used

- **React**: 18.3.1
- **Ky**: 1.7.2
- **Mantine (Material-UI)**:
  - `@mantine/core`: 7.16.0
  - `@mantine/dates`: 7.16.0
- **Docker**: Used for containerization
- **Nginx**: Used as a web server
- **Husky**: 9.1.6 (for Git hooks)
- **PNPM**: >=9.11.0 (for package management)
- **Vite**: 5.4.10 (for build tooling)
- **TypeScript**: 5.6.3 (for type checking)
- **TSX**: 4.19.2 (for running TypeScript files)
- **Zod**: 3.23.8 (for schema validation)
- **ESLint**: 9.13.0 (for linting)
- **Prettier**: 3.3.3 (for code formatting)
- **Vitest**: 2.1.4 (for testing)

## Directory Structure

```bash
├───assets
│   ├───icons
│   └───images
│       └───logos
├───auth
├───components
│   ├───alert
│   ├───breadcrumbs
│   ├───button
│   ├───checkbox
│   ├───chip
│   ├───collapse
│   ├───color-input
│   ├───datepicker
│   ├───dropzone
│   ├───input
│   ├───link
│   ├───loader
│   ├───modal
│   ├───monthpicker
│   ├───pattern-dropdown
│   ├───popover
│   ├───react-hook-form
│   │   ├───form-checkbox
│   │   ├───form-color-input
│   │   ├───form-date-picker
│   │   ├───form-input
│   │   ├───form-month-picker
│   │   ├───form-pattern-input
│   │   ├───form-select
│   │   └───form-year-input
│   ├───revision-summary-card
│   ├───search
│   │   ├───aircraft
│   │   ├───customer-code
│   │   ├───family-fleet-type
│   │   ├───fleet-type
│   │   ├───hangar
│   │   ├───line
│   │   └───opco
│   ├───select
│   │   └───opco
│   ├───table
│   ├───table-not-found
│   ├───tabs
│   ├───tooltip
│   ├───upload-batch
│   └───yearpicker
├───config
├───constants
├───hooks
│   ├───use-copy-text
│   ├───use-debounce
│   ├───use-modal
│   ├───use-notification
│   ├───use-react-mutate
│   ├───use-react-query
│   └───use-store
├───layout
│   ├───logout-modal
│   └───navigation
│       └───components
│           ├───logout
│           └───navigation-collapse
├───locales
│   └───en
├───mocks
│   └───api
│       └───users
├───pages
│   ├───dynamic-view
│   │   └───components
│   │       ├───aircraft-search
│   │       ├───dynamic-view-calendar
│   │       ├───dynamic-view-filters
│   │       │   └───filters-title
│   │       ├───event-information-modal
│   │       ├───explore-section
│   │       ├───floating-button
│   │       ├───quick-actions
│   │       └───visualization-and-layout-section
│   ├───home
│   │   └───components
│   │       ├───create-edit-revision
│   │       ├───hero-section
│   │       ├───revision-actions
│   │       ├───revision-filters
│   │       │   ├───dinamic-input
│   │       │   ├───filter-title
│   │       │   ├───filters-summary
│   │       │   └───opco-list
│   │       ├───revision-info-card
│   │       └───search-revision
│   ├───login
│   ├───parameters
│   │   ├───components
│   │   │   ├───search-check-type
│   │   │   ├───search-customer
│   │   │   └───search-section
│   │   ├───general
│   │   │   ├───aircraft
│   │   │   ├───category
│   │   │   ├───check-type
│   │   │   ├───customer
│   │   │   ├───family-fleet
│   │   │   ├───fleet-type
│   │   │   ├───hangar
│   │   │   ├───line
│   │   │   └───type-of-revision
│   │   └───revision
│   │       ├───block-restriction
│   │       └───heat-map
│   ├───revenue-options
│   └───revision
├───providers
│   ├───msal-browser
│   └───react-query
├───router
├───services
│   ├───ky-request
│   └───token-listener
├───store
│   ├───auth
│   ├───revisions
│   └───system
├───tests
│   └───utils
│       ├───renderWithRouter
│       └───test-wrapper
├───types
│   ├───api
│   │   ├───parameters
│   │   │   ├───aircraft
│   │   │   ├───block-restriction
│   │   │   ├───category
│   │   │   ├───check-type
│   │   │   ├───customers
│   │   │   ├───excel
│   │   │   ├───hangar
│   │   │   ├───heat-map
│   │   │   ├───line
│   │   │   ├───opco
│   │   │   ├───pattern
│   │   │   └───type-of-revision
│   │   └───revisions
│   │       └───search
│   ├───msal
│   └───utils
└───utils
    ├───base64
    ├───debounce
    ├───dowload-blob
    ├───hasChanges
    ├───is-empty
    ├───is-equal
    ├───omit
    ├───parse-jwt
    ├───parseExcelFile
    ├───queryParams
    ├───rest-resolver
    ├───tailwind-variants
    ├───transform-blob
    ├───variables
    ├───with-forward-ref
    └───with-memoization
```

## Key Directories and Files

- **src/**: Contains the main source code of the application.
  - **components/**: Reusable React components.
  - **config/**: Configuration files for the application.
  - **constants/**: Constant values used throughout the application.
  - **hooks/**: Custom React hooks.
  - **pages/**: Different pages of the application.
  - **store/**: State management using Zustand.
  - **types/**: TypeScript type definitions.
- **public/**: Static assets.
- **scripts/**: Utility scripts for various tasks.
- **plugins/**: Custom Vite plugins.

## Special Files

- **locale.json**: Used for localization and internationalization.
- **.env**: Environment variables for the application.
- **.env.example**: Example environment variables file.
- **tsconfig.json**: TypeScript configuration.
- **vite.config.ts**: Vite configuration.
- **vitest.config.ts**: Vitest configuration.
- **Dockerfile**: Docker configuration for development.
- **Dockerfile.prod**: Docker configuration for production.
- **nginx.conf**: Nginx configuration file.

## Usage of Config Directory

The `src/config` directory contains configuration files for various parts of the application, including:

- **application-insights.ts**: Configuration for Application Insights.
- **env.ts**: Environment variable schema validation using Zod.
- **i18next.ts**: Configuration for i18next (localization).

## Usage of Dockerfile and Dockerfile.prod

- **Dockerfile**: Used for building the application in a development environment. It installs dependencies, builds the application, and serves it using Nginx.
- **Dockerfile.prod**: Similar to `Dockerfile`, but optimized for production. It sets environment variables for production, installs dependencies, builds the application, and serves it using Nginx.

## Applications Architecture and Communication
This frontend application has a straightforward architecture:
- **Components**: are the reusable building blocks of the UI.
- **Pages**: are the views/pages of the application. Components are utilized to build views.
- **Router**: is a special component of React that enables navigation between pages.
- **Services**: are responsible for providing the data shown in the views and communicate the application with the outside world/internet (e.g., Microsoft Entra ID for authentication, and the HMS API).
- **Store**: the store serves as a local state management solution for the application. The state of the application is composed of several pieces, including the authentication with MSAL, temporal objects for certain features, manage inactivity time, etc.

![FE-BE Architecture and Communication](/docs/FE-BE_Architecture_Communication.png)

## Cloud Architecture
The following diagram illustrates the Azure Cloud components in use. The HMS frontend (this application) interacts mainly with the HMS API to make queries and DB oeprations and with the Azure Storage Account to request media such as images as well as to uplaod files for the Massive Uploads features.

![Cloud Architecture Diagram](/docs/Cloud_Architecture.png)
