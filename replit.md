# SihatTB - Tuberculosis Care Management PWA

## Overview

SihatTB is a comprehensive Progressive Web Application (PWA) designed for tuberculosis (TB) care management. The application serves both patients and healthcare providers (doctors) with role-based dashboards and features. Built as a mobile-first PWA with React, Vite, and Express, it provides a unified platform for medication tracking, patient monitoring, communication, and care coordination.

The system supports two primary user roles: patients who can track their treatment progress and communicate with doctors, and healthcare providers who can monitor multiple patients, manage appointments, and respond to patient concerns.

## Recent Changes (Latest: August 26, 2025)

### Pilot Study Implementation
- **Database Schema**: Enhanced with new tables for pilot study data (spiritual_logs, model_metrics, education_articles)
- **Doctor Dashboard**: Added comprehensive pilot study summary with real research metrics (85% adherence vs 62% baseline)  
- **AI Model Metrics**: Integrated CheXNet performance data (92% sensitivity, 89% specificity, 88.6% precision, 0.94 AUC)
- **Islamic Education**: New education category with 5 authentic Islamic health articles integrated into pilot study
- **Patient Experience**: Added 6-week pilot badge to patient dashboard with research context

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing with role-based route protection
- **UI Framework**: Radix UI components with Tailwind CSS for consistent, accessible design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **PWA Features**: Service worker implementation with caching strategies and offline support

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Development Integration**: Vite middleware integrated into Express for seamless full-stack development
- **API Design**: RESTful API endpoints with role-based access control
- **Request Handling**: Express middleware for authentication, logging, and error handling
- **File Structure**: Modular route organization with separate storage abstraction layer

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Shared schema definitions between frontend and backend
- **Migrations**: Drizzle Kit for database schema management and versioning

### Authentication & Authorization
- **Authentication Provider**: Supabase Auth for user management and session handling
- **Authorization**: Role-based access control (patient/doctor roles)
- **Session Management**: JWT tokens with secure cookie storage
- **Route Protection**: Frontend route guards based on authentication state and user roles

### Development Environment
- **Monorepo Structure**: Single repository with client, server, and shared code
- **TypeScript Configuration**: Shared TypeScript configuration with path mapping
- **Development Server**: Single-port development with Express serving both API and frontend
- **Hot Reload**: Vite HMR integrated with Express for real-time development feedback

### Mobile-First Design
- **Responsive Design**: Tailwind CSS with mobile-first approach
- **Touch Interface**: Optimized touch targets and gestures for mobile devices
- **Bottom Navigation**: Mobile-native navigation pattern for patient interface
- **Progressive Enhancement**: Core functionality works offline with service worker caching

## External Dependencies

### Core Services
- **Supabase**: Complete backend-as-a-service for authentication, real-time database, and file storage with Row Level Security (RLS)
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling and edge locations
- **Replit**: Development environment and hosting platform with integrated deployment

### UI/UX Libraries
- **Radix UI**: Unstyled, accessible component primitives for dialog, dropdown, form controls
- **Tailwind CSS**: Utility-first CSS framework with custom design system variables
- **Lucide Icons**: Consistent iconography throughout the application
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Runtime type validation for forms and API data

### Development Tools
- **TypeScript**: Static type checking across the entire application stack
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and autoprefixer
- **Drizzle Kit**: Database migration and introspection tools

### Third-Party Integrations
- **ChatGPT**: External AI assistant accessed via floating action button for patient support
- **Google Fonts**: Custom typography with DM Sans, Architects Daughter, and other web fonts
- **PWA Manifest**: Native app-like installation and behavior on mobile devices

### Development Dependencies
- **Vite Plugins**: Runtime error overlay, cartographer for Replit integration
- **React Query DevTools**: Development debugging for API state management
- **Service Worker**: Custom caching strategies for offline functionality and performance