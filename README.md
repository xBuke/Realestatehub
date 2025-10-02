# HomeLeadHub

A modern, feature-rich Real Estate Lead Management Platform built with Next.js 14, TypeScript, and Tailwind CSS. Designed for seamless integration with n8n workflows and automation.

## 🚀 Features

### Core Functionality
- **Lead Management**: Complete CRUD operations for real estate leads
- **Role-Based Access Control**: Admin and Agent roles with different permissions
- **Internationalization**: Full i18n support (English/Croatian) with localStorage persistence
- **Dark Mode**: System preference detection with manual toggle
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### Advanced Features
- **LeadDetailsDrawer**: Comprehensive lead view with Info, Messages, and Bookings tabs
- **Real-time Updates**: Live data synchronization with n8n workflows
- **Loading States**: Skeleton loaders and smooth transitions
- **Empty States**: Helpful CTAs and guidance for users
- **Tooltips**: Contextual help for mock-only features

### n8n Integration
- **Workflow Triggers**: Pre-configured integration points for automation
- **API Endpoints**: RESTful API for external system integration
- **Webhook Support**: Real-time data synchronization
- **Error Handling**: Comprehensive error management and logging

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **State Management**: React Context API
- **Internationalization**: Custom i18n solution
- **Integration**: n8n workflow automation

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd homeleadhub

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── bookings/      # Booking endpoints
│   │   ├── leads/         # Lead endpoints
│   │   └── messages/      # Message endpoints
│   ├── leads/             # Leads page
│   ├── inbox/             # Inbox page
│   ├── booking/           # Booking page
│   ├── notifications/      # Notifications page
│   ├── roadmap/           # Roadmap page (Admin only)
│   └── layout.tsx         # Root layout with providers
├── components/             # Reusable UI components
│   ├── LeadsTable.tsx     # Main leads table
│   ├── LeadDetailsDrawer.tsx # Lead detail modal
│   ├── TopNav.tsx         # Top navigation
│   ├── Sidebar.tsx        # Side navigation
│   ├── LoadingSkeleton.tsx # Loading states
│   ├── EmptyState.tsx     # Empty state components
│   ├── Tooltip.tsx        # Tooltip component
│   └── RoleGuard.tsx      # Role-based access control
├── contexts/              # React Context providers
│   ├── I18nContext.tsx   # Internationalization
│   ├── AppStateContext.tsx # Application state
│   └── ThemeContext.tsx   # Dark mode support
├── data/                  # Mock data files
│   ├── leads.json         # Lead data
│   ├── messages.json      # Message data
│   ├── bookings.json      # Booking data
│   └── notifications.json # Notification data
├── i18n/                  # Translation files
│   ├── en.json           # English translations
│   └── hr.json           # Croatian translations
├── lib/                   # Utility functions
│   └── inMemoryStore.ts  # In-memory data store
└── types/                 # TypeScript type definitions
    └── index.ts          # Type definitions
```

## 🎯 Routes Overview

| Route | Description | Access Level |
|-------|-------------|--------------|
| `/` | Dashboard with KPIs and overview | All users |
| `/leads` | Lead management table | All users |
| `/inbox` | Unified message inbox | All users |
| `/booking` | Booking calendar and management | All users |
| `/notifications` | System notifications | All users |
| `/roadmap` | Development roadmap | Admin only |

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database (for production)
DATABASE_URL=postgresql://user:password@localhost:5432/homeleadhub

# n8n Integration
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook
N8N_API_KEY=your_api_key

# WhatsApp Business API
WHATSAPP_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Slack Notifications
SLACK_WEBHOOK_URL=your_slack_webhook_url
```

### Mock Data

Edit mock data in the `src/data/` directory:

- **`leads.json`**: Lead information and status
- **`messages.json`**: Message history and conversations
- **`bookings.json`**: Scheduled viewings and appointments
- **`notifications.json`**: System notifications and alerts

### Customization

#### Adding New Languages

1. Create new translation file: `src/i18n/{language}.json`
2. Update `I18nContext.tsx` to include the new language
3. Add language option to the language toggle

#### Adding New Roles

1. Update `types/index.ts` to include new role type
2. Modify `AppStateContext.tsx` for role logic
3. Update `RoleGuard.tsx` for access control
4. Add role-specific UI elements

## 🌐 Internationalization

The application supports multiple languages with automatic detection and manual switching:

### Supported Languages
- **English** (en) - Default
- **Croatian** (hr) - Full translation

### Adding Translations

1. **Edit translation files**: `src/i18n/en.json` and `src/i18n/hr.json`
2. **Use in components**: `const { t } = useI18n(); t('key.subkey')`
3. **Nested keys**: Use dot notation for nested translations

Example:
```typescript
// Translation file
{
  "leads": {
    "title": "Leads",
    "status": {
      "new": "New"
    }
  }
}

// Component usage
t('leads.title')        // "Leads"
t('leads.status.new')   // "New"
```

### Language Persistence

User language preference is automatically saved to localStorage and restored on page reload.

## 👥 Role-Based Access Control

### Roles

- **Admin**: Full access to all features
  - Can change lead status
  - Can add/edit leads
  - Can access roadmap
  - Can manage all data

- **Agent**: Limited access for field agents
  - Read-only access to most features
  - Cannot change lead status
  - Cannot add new leads
  - Cannot access roadmap

### Role Persistence

User role preference is saved to localStorage and persists across sessions.

### Using RoleGuard

```tsx
import RoleGuard from '@/components/RoleGuard';

// Show content only to admins
<RoleGuard allowedRoles={['admin']}>
  <AdminOnlyComponent />
</RoleGuard>

// Show content to both roles
<RoleGuard allowedRoles={['admin', 'agent']}>
  <SharedComponent />
</RoleGuard>
```

## 🔗 n8n Integration

### Integration Points

The application includes `// n8n:` anchors throughout the codebase to identify integration points:

- **Lead Creation**: `src/components/LeadsTable.tsx`
- **Message Handling**: `src/components/LeadDetailsDrawer.tsx`
- **Booking Management**: `src/components/LeadDetailsDrawer.tsx`
- **Status Updates**: `src/components/LeadDetailsDrawer.tsx`

### Workflow Triggers

| Trigger | Location | Description |
|---------|----------|-------------|
| `newLead` | LeadsTable EmptyState | New lead creation |
| `newMessage` | LeadDetailsDrawer Messages | Incoming message |
| `sendMessage` | LeadDetailsDrawer Messages | Outgoing message |
| `createBooking` | LeadDetailsDrawer Bookings | Schedule viewing |
| `updateLeadStatus` | LeadDetailsDrawer Info | Status change |
| `updateLeadNotes` | LeadDetailsDrawer Info | Notes update |

### API Endpoints

The application expects these API endpoints:

```typescript
// Lead management
GET    /api/leads              // Fetch all leads
PATCH  /api/leads/:id          // Update lead

// Message management  
GET    /api/messages?leadId=:id // Fetch lead messages
POST   /api/messages           // Send message

// Booking management
GET    /api/bookings?leadId=:id // Fetch lead bookings
POST   /api/bookings           // Create booking
```

See [docs/integration-notes.md](docs/integration-notes.md) for detailed n8n workflow examples and payloads.

## 🎨 Theming and Customization

### Dark Mode

The application includes full dark mode support:

- **Automatic Detection**: Respects system preference
- **Manual Toggle**: User can override system setting
- **Persistence**: Preference saved to localStorage
- **Smooth Transitions**: CSS transitions for theme changes

### Customizing Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          // Your custom color palette
        }
      }
    }
  }
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub repository
2. Connect to Vercel
3. Configure environment variables
4. Deploy automatically

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup

1. **Database**: Set up PostgreSQL database
2. **n8n**: Configure n8n instance with webhooks
3. **APIs**: Configure WhatsApp, email, and other integrations
4. **Monitoring**: Set up error tracking and analytics

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm run test

# Type checking
npm run type-check

# Linting
npm run lint

# Build verification
npm run build
```

### Test Data

Use the mock data in `src/data/` for testing:

- **Leads**: 20+ sample leads with various statuses
- **Messages**: Conversation history
- **Bookings**: Scheduled viewings
- **Notifications**: System alerts

## 📊 Performance

### Optimization Features

- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component
- **Font Optimization**: Google Fonts optimization
- **Bundle Analysis**: Built-in bundle analyzer

### Monitoring

Track these metrics:

- **Page Load Times**: Core Web Vitals
- **API Response Times**: Backend performance
- **User Interactions**: Feature usage analytics
- **Error Rates**: Application stability

## 🔒 Security

### Security Features

- **Input Validation**: All user inputs validated
- **XSS Protection**: React's built-in protection
- **CSRF Protection**: Next.js CSRF tokens
- **Role-Based Access**: Granular permissions
- **Data Encryption**: Sensitive data encrypted

### Best Practices

1. **Environment Variables**: Never commit secrets
2. **API Authentication**: Implement proper auth
3. **Rate Limiting**: Prevent abuse
4. **Input Sanitization**: Clean all inputs
5. **Regular Updates**: Keep dependencies updated

## 🐛 Known Limitations

### Current Limitations

1. **Read-Only File System**: Mock data is read-only in production
2. **No Real Database**: Uses in-memory storage for demo
3. **Limited API**: Basic CRUD operations only
4. **No Authentication**: Demo mode without real auth
5. **No Real Integrations**: Mock WhatsApp/email functionality

### Workarounds

- **Database**: Implement real database connection
- **Authentication**: Add NextAuth.js or similar
- **Real APIs**: Connect to actual WhatsApp/email services
- **File Storage**: Implement proper file upload system

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit changes: `git commit -m 'Add amazing feature'`
5. Push to branch: `git push origin feature/amazing-feature`
6. Open Pull Request

### Code Style

- **TypeScript**: Strict type checking enabled
- **ESLint**: Configured with Next.js rules
- **Prettier**: Code formatting
- **Conventional Commits**: Standard commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help

1. **Documentation**: Check this README and integration notes
2. **Issues**: Create GitHub issue for bugs
3. **Discussions**: Use GitHub Discussions for questions
4. **Email**: Contact support for urgent issues

### Common Issues

**Q: App won't start**
A: Check Node.js version (18+) and run `npm install`

**Q: Dark mode not working**
A: Ensure Tailwind CSS is properly configured with `darkMode: 'class'`

**Q: Translations not loading**
A: Check that translation files exist in `src/i18n/`

**Q: n8n integration not working**
A: Verify webhook URLs and API endpoints are correct

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS.