# TechHealth Hub - Frontend

Modern, responsive web application for TechHealth Hub digital health platform.

## 🚀 Quick Start

### Prerequisites
- Node.js v20.9.0 or higher (v18.20.4 currently works but not recommended)
- npm v9.0.0 or higher

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Add your logo**
Place your TechHealth Hub logo in:
```
public/assets/images/logo.png
```

3. **Configure API endpoint**
Create a `.env.local` file in the frontend root:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🎨 Features

### Landing Page
- Modern, responsive design with gradient backgrounds
- Hero section with clear value proposition
- Feature showcase (Teleconsultations, E-Prescriptions, Medicine Delivery)
- "How It Works" section
- Call-to-action sections
- Comprehensive footer with navigation

### Planned Pages
- **Patient Portal**: Book consultations, view prescriptions, track orders
- **Doctor Portal**: Manage consultations, issue prescriptions
- **Pharmacy Portal**: Receive orders, update inventory, manage deliveries
- **Admin Dashboard**: Platform analytics, user management, settlements

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Font**: Geist (optimized with next/font)

## 📁 Project Structure

```
frontend/
├── public/
│   ├── assets/
│   │   └── images/          # Logo and images
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── src/
│   └── app/
│       ├── globals.css      # Global styles
│       ├── layout.tsx       # Root layout
│       └── page.tsx         # Landing page
├── .env.local               # Environment variables
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 🎨 Design System

### Color Palette
- **Primary Blue**: `from-blue-600 to-blue-700`
- **Primary Green**: `from-green-600 to-green-700`
- **Gradient**: `from-blue-600 to-green-600`
- **Background**: `from-blue-50 via-white to-green-50`
- **Text**: Gray scale (900, 700, 600, 400)

### Typography
- **Headings**: Bold, large sizes (text-4xl to text-6xl)
- **Body**: Regular weight, readable sizes (text-base to text-xl)
- **Font Family**: Geist Sans (default), Geist Mono (code)

### Components
- **Buttons**: Rounded-full with gradient backgrounds
- **Cards**: Rounded-2xl with hover effects
- **Icons**: Lucide React icons with consistent sizing
- **Spacing**: Consistent padding and margins using Tailwind

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

Key responsive features:
- Collapsible navigation menu
- Stacked layouts on mobile
- Grid layouts on desktop
- Flexible typography scaling

## 🔗 Navigation Structure

### Public Pages
- `/` - Landing page
- `/login` - User login
- `/register` - User registration (with role selection)
- `/about` - About TechHealth Hub

### Patient Portal (Authenticated)
- `/dashboard` - Patient dashboard
- `/consultations` - Book and view consultations
- `/prescriptions` - View prescriptions
- `/orders` - Track medicine orders

### Doctor Portal (Authenticated)
- `/doctor/dashboard` - Doctor dashboard
- `/doctor/consultations` - Manage consultations
- `/doctor/prescriptions` - Issue prescriptions

### Pharmacy Portal (Authenticated)
- `/pharmacy/dashboard` - Pharmacy dashboard
- `/pharmacy/orders` - Manage orders
- `/pharmacy/inventory` - Manage stock

### Admin Portal (Authenticated)
- `/admin/dashboard` - Admin dashboard
- `/admin/users` - User management
- `/admin/settlements` - Financial settlements

## 🚀 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🎯 Next Steps for Development

1. **Authentication Pages**
   - Create login page with role-based routing
   - Create registration page with multi-step form
   - Implement JWT token management

2. **Patient Portal**
   - Dashboard with upcoming consultations
   - Consultation booking interface
   - Prescription viewer
   - Order tracking

3. **Doctor Portal**
   - Consultation management
   - Prescription creation form
   - Patient medical records viewer

4. **Pharmacy Portal**
   - Order fulfillment interface
   - Inventory management
   - Delivery tracking

5. **Admin Dashboard**
   - Analytics and metrics
   - User verification
   - Settlement processing

## 🔌 API Integration

The frontend communicates with the backend API at `http://localhost:5000/api`

Example API call with Axios:
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Example: Login
const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};
```

## 🎨 Branding

**Name**: TechHealth Hub  
**Tagline**: Connecting Care Digitally in Luo Nyanza  
**Logo Location**: `public/assets/images/logo.png`

**Brand Colors**:
- Primary: Blue (#2563EB) to Green (#16A34A) gradient
- Secondary: White, Gray scale
- Accent: Purple, Orange (for specific features)

## 📱 Mobile App (Future)

The design is mobile-first and can be adapted for:
- React Native mobile app
- Flutter mobile app
- Progressive Web App (PWA)

## 🌐 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel deploy
```

### Other Platforms
- Netlify
- AWS Amplify
- Google Cloud Run

## 📞 Support

For development questions or issues, contact the development team.

---

**TechHealth Hub Frontend** - Built with Next.js, TypeScript & TailwindCSS
