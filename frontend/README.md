# Nexus ChequeGuard - Intelligent Cheque Processing System

Frontend React application for enterprise-grade cheque validation and exception handling system integrated with mainframe technology.

## 🎯 Features

- **User Authentication** - Secure login for Admin and Employee roles
- **Cheque Validation** - Real-time validation of cheque numbers and account status
- **Exception Handling** - Comprehensive dashboard for managing validation exceptions
- **Reports** - Generate and download processing reports
- **Admin Panel** - User management and system analytics (Admin only)

## 🏗️ Architecture

### Frontend Stack
- **React 18** - Modern UI library
- **Vite** - Lightning-fast build tool
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn UI** - Beautiful component library
- **React Router** - Client-side routing
- **React Query** - Server state management

### Key Pages
- `/login` - Authentication page
- `/dashboard` - Main dashboard with statistics
- `/validate` - Cheque validation interface
- `/exceptions` - Exception management
- `/reports` - Report generation and history
- `/admin` - Admin panel (Admin role only)

## 🚀 Getting Started

```sh
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 👤 Demo Credentials

Use any username with password to login:
- Admin role: Use "admin" as username
- Employee role: Use any other username

## 🔌 Backend Integration

The frontend is designed to integrate with your **Node.js + Express + DB2** backend. All API calls are centralized in `src/services/api.ts`.

### Required API Endpoints

```typescript
POST /api/auth/login              // User authentication
POST /api/cheque/validate         // Validate cheque number
GET  /api/account/status/:accNo   // Check account status
GET  /api/exceptions              // Fetch all exceptions
POST /api/exceptions/resolve/:id  // Resolve an exception
POST /api/reports                 // Generate report
```

### Integration Steps

1. **Set Backend URL**
   ```bash
   # Create .env file in project root
   VITE_API_URL=http://your-backend-url:3000/api
   ```

2. **Update API Service**
   - Open `src/services/api.ts`
   - Uncomment the actual fetch calls
   - Remove mock data returns
   - Add JWT token handling

3. **Example API Integration**
   ```typescript
   // In src/services/api.ts
   export const chequeAPI = {
     validate: async (chequeNo: string) => {
       const token = localStorage.getItem('token');
       const response = await fetch(`${API_BASE_URL}/cheque/validate`, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${token}`,
         },
         body: JSON.stringify({ chequeNo }),
       });
       return response.json();
     },
   };
   ```

## 🛠️ Mainframe Integration

### DB2 Connection (Backend)
Your Node.js backend should use `ibm_db` package:

```javascript
const ibmdb = require('ibm_db');
const connStr = "DATABASE=SAMPLE;HOSTNAME=localhost;PORT=50000;PROTOCOL=TCPIP;UID=username;PWD=password";

ibmdb.open(connStr, (err, conn) => {
  if (err) return console.error(err);
  conn.query("SELECT * FROM cheque_master WHERE cheque_no = ?", [chequeNo], callback);
});
```

### COBOL Integration
- Use JCL to submit COBOL validation jobs
- COBOL programs update exception table in DB2
- Frontend polls `/api/exceptions` for updates

### REXX Automation
- Schedule batch jobs for nightly validation
- Trigger report generation
- Send email alerts for critical exceptions

## 📊 Expected Database Schema

```sql
-- cheque_master table
CREATE TABLE cheque_master (
  cheque_no VARCHAR(20) PRIMARY KEY,
  account_no VARCHAR(20) NOT NULL,
  issue_date DATE,
  valid_flag CHAR(1) DEFAULT 'Y'
);

-- account_master table
CREATE TABLE account_master (
  account_no VARCHAR(20) PRIMARY KEY,
  holder_name VARCHAR(100) NOT NULL,
  status VARCHAR(10) DEFAULT 'OPEN'
);

-- exceptions table
CREATE TABLE exceptions (
  id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  cheque_no VARCHAR(20) NOT NULL,
  error_type VARCHAR(50) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved CHAR(1) DEFAULT 'N'
);

-- users table
CREATE TABLE users (
  id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL
);
```

## 🎨 Design System

Professional banking theme with semantic color tokens:
- **Primary**: Blue (#3B82F6) - Main brand color
- **Success**: Green - Valid operations
- **Warning**: Orange - Exceptions
- **Destructive**: Red - Errors

All colors defined in `src/index.css` using HSL values for theming support.

## 📱 Responsive Design

Fully responsive interface optimized for:
- **Desktop**: 1920px+
- **Laptop**: 1024px - 1920px
- **Tablet**: 768px - 1024px
- **Mobile**: 320px - 768px

## 🔐 Authentication Flow

1. User enters credentials on `/login`
2. Frontend calls `POST /api/auth/login`
3. Backend validates against DB2 users table
4. JWT token returned and stored in localStorage
5. User redirected to `/dashboard`
6. Protected routes verify authentication

## 🎯 Next Steps for Backend Development

1. ✅ Set up Node.js + Express server
2. ✅ Install `ibm_db` package for DB2 connectivity
3. ✅ Implement REST API endpoints
4. ✅ Add JWT authentication middleware
5. ✅ Create COBOL programs for batch validation
6. ✅ Write JCL scripts for job submission
7. ✅ Develop REXX scripts for automation
8. ✅ Test frontend-backend integration

## 📁 Project Structure

```
src/
├── components/
│   ├── dashboard/
│   │   └── StatsCard.tsx
│   ├── layout/
│   │   ├── DashboardLayout.tsx
│   │   └── Sidebar.tsx
│   └── ui/                    # Shadcn UI components
├── contexts/
│   └── AuthContext.tsx        # Authentication state
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── ValidateCheque.tsx
│   ├── Exceptions.tsx
│   ├── Reports.tsx
│   └── AdminPanel.tsx
├── services/
│   └── api.ts                 # API integration layer
├── App.tsx                    # Route configuration
└── index.css                  # Design system tokens
```

## 📚 Additional Resources

- [IBM DB2 Documentation](https://www.ibm.com/docs/en/db2)
- [Node.js ibm_db Package](https://www.npmjs.com/package/ibm_db)
- [COBOL Programming Guide](https://www.ibm.com/docs/en/cobol-zos)
- [React Documentation](https://react.dev)
- [Shadcn UI Components](https://ui.shadcn.com)

## 📞 Support

For integration questions or technical support, please refer to your mainframe documentation or contact your system administrator.

---

**Built with ❤️ for enterprise banking solutions**

**Lovable Project**: https://lovable.dev/projects/d4db63a6-66ac-45bc-a1d1-16dfad8434c9
