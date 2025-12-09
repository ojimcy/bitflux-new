# Development Guidelines

This document outlines coding standards, patterns, and rules to prevent common errors and maintain code quality in the BitFlux application.

## Table of Contents

1. [TypeScript Best Practices](#typescript-best-practices)
2. [React & Vite Development Rules](#react--vite-development-rules)
3. [TanStack Query Patterns](#tanstack-query-patterns)
4. [Form Handling with React Hook Form & Zod](#form-handling-with-react-hook-form--zod)
5. [React Router Patterns](#react-router-patterns)
6. [shadcn/ui Component Usage](#shadcnui-component-usage)
7. [State Management](#state-management)
8. [Animation Patterns](#animation-patterns)
9. [3D Graphics with React Three Fiber](#3d-graphics-with-react-three-fiber)
10. [Code Review Checklist](#code-review-checklist)
11. [Testing Guidelines](#testing-guidelines)

---

## TypeScript Best Practices

### Rule 1: Always Use Type Guards for Error Handling

**Current Config Note**: Strict mode is disabled in tsconfig.json. While this allows flexibility, we should still follow strict patterns manually.

❌ **Bad:**

```typescript
catch (error) {
  console.error(error.message); // TypeScript won't catch this error
  throw new Error(error.message);
}
```

✅ **Good:**

```typescript
catch (error: unknown) {
  console.error('Operation failed:', error);

  if (error instanceof Error) {
    throw new Error(error.message);
  }

  throw new Error('An unknown error occurred');
}
```

### Rule 2: Use Zod for Runtime Type Validation

Always validate external data (API responses, localStorage, user input) with Zod schemas.

✅ **Good:**

```typescript
import { z } from 'zod';

// Define schema
const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
});

type User = z.infer<typeof userSchema>;

// Validate API response
const response = await fetch('/api/user');
const data = await response.json();
const user = userSchema.parse(data); // Throws if invalid
```

### Rule 3: Avoid Implicit Any

Even though `noImplicitAny: false`, always add explicit types:

❌ **Bad:**

```typescript
function processData(data) { // Implicit any
  return data.map(item => item.value);
}
```

✅ **Good:**

```typescript
interface DataItem {
  value: string;
  label: string;
}

function processData(data: DataItem[]): string[] {
  return data.map(item => item.value);
}
```

### Rule 4: Type-Safe Event Handlers

```typescript
// For form events
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  // ...
};

// For input events
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value);
};

// For button clicks
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.stopPropagation();
  // ...
};
```

### Rule 5: Proper Null/Undefined Handling

Even with `strictNullChecks: false`, always handle null/undefined:

```typescript
// Use optional chaining
const userName = user?.profile?.name;

// Use nullish coalescing
const displayName = userName ?? 'Anonymous';

// Type guard for arrays
if (items && items.length > 0) {
  // Safe to access items
}
```

---

## React & Vite Development Rules

### Rule 1: Use Path Aliases Correctly

Current path mappings:
- `@/*` → `./client/*`
- `@shared/*` → `./shared/*`

```typescript
// Correct imports
import { Button } from '@/components/ui/button';
import { UserSchema } from '@shared/schemas/user';

// Avoid relative imports for deeply nested files
// ❌ import { Button } from '../../../components/ui/button';
```

### Rule 2: Environment Variables

Vite uses `import.meta.env` (NOT `process.env`):

```typescript
// Correct
const apiUrl = import.meta.env.VITE_API_URL;

// Type-safe env variables
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WS_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

Create `src/vite-env.d.ts`:

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  // Add more env variables here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### Rule 3: Lazy Loading Routes

Use React.lazy for code splitting:

```typescript
import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';

const Dashboard = lazy(() => import('./pages/app/Dashboard'));

// In routes
<Route
  path="/app/dashboard"
  element={
    <Suspense fallback={<LoadingSpinner />}>
      <Dashboard />
    </Suspense>
  }
/>
```

### Rule 4: Proper Asset Imports

```typescript
// For images in src/assets
import logo from '@/assets/logo.svg';

// For public assets (don't need import)
<img src="/favicon.ico" alt="Favicon" />
```

### Rule 5: Use React 19 Features

This project uses React 19, leverage new features:

```typescript
// use() hook for promises
import { use } from 'react';

function UserProfile({ userPromise }) {
  const user = use(userPromise);
  return <div>{user.name}</div>;
}

// Form actions
<form action={handleSubmit}>
  <button formAction={handleDelete}>Delete</button>
</form>
```

---

## TanStack Query Patterns

### Rule 1: Consistent Query Key Structure

```typescript
// Query key factory pattern
const queryKeys = {
  all: ['todos'] as const,
  lists: () => [...queryKeys.all, 'list'] as const,
  list: (filters: string) => [...queryKeys.lists(), { filters }] as const,
  details: () => [...queryKeys.all, 'detail'] as const,
  detail: (id: string) => [...queryKeys.details(), id] as const,
};
```

### Rule 2: Type-Safe Queries

```typescript
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
});

type User = z.infer<typeof userSchema>;

const useUser = (userId: string) => {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: async (): Promise<User> => {
      const response = await fetch(`/api/users/${userId}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch user: ${response.statusText}`);
      }

      const data = await response.json();
      return userSchema.parse(data); // Runtime validation
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  });
};
```

### Rule 3: Mutation Error Handling

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userData: CreateUserInput) => {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create user');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User created successfully');
    },
    onError: (error: unknown) => {
      console.error('Create user error:', error);

      const message = error instanceof Error
        ? error.message
        : 'Failed to create user';

      toast.error(message);
    },
  });
};
```

### Rule 4: Optimistic Updates

```typescript
const useUpdatePosition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePosition,
    onMutate: async (newPosition) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['positions'] });

      // Snapshot previous value
      const previousPositions = queryClient.getQueryData(['positions']);

      // Optimistically update
      queryClient.setQueryData(['positions'], (old: Position[]) => {
        return old.map(p => p.id === newPosition.id ? newPosition : p);
      });

      // Return context with snapshot
      return { previousPositions };
    },
    onError: (err, newPosition, context) => {
      // Rollback on error
      queryClient.setQueryData(['positions'], context?.previousPositions);
      toast.error('Failed to update position');
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
  });
};
```

### Rule 5: Loading and Error States

```typescript
function UserList() {
  const { data, isLoading, error, isError } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  });

  if (isLoading) {
    return <Skeleton className="w-full h-64" />;
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : 'Failed to load users'}
        </AlertDescription>
      </Alert>
    );
  }

  return <div>{/* Render data */}</div>;
}
```

---

## Form Handling with React Hook Form & Zod

### Rule 1: Schema-First Form Definition

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Define schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = (data: LoginFormData) => {
    console.log('Valid data:', data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* Form fields */}
    </form>
  );
}
```

### Rule 2: Use shadcn/ui Form Components

```typescript
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

function SignupForm() {
  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                We'll never share your email.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Submitting...' : 'Submit'}
        </Button>
      </form>
    </Form>
  );
}
```

### Rule 3: Custom Zod Validators

```typescript
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// Custom refinements
const signupSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Async validation
const usernameSchema = z.string().refine(
  async (username) => {
    const response = await fetch(`/api/check-username/${username}`);
    return response.ok;
  },
  { message: 'Username already taken' }
);
```

### Rule 4: Form State Management

```typescript
function EditProfileForm() {
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  // Watch specific fields
  const watchEmail = form.watch('email');

  // Get form state
  const { isDirty, isValid, isSubmitting, errors } = form.formState;

  // Reset form
  const handleReset = () => {
    form.reset();
  };

  // Set errors manually
  const handleApiError = (error: ApiError) => {
    form.setError('root', {
      type: 'manual',
      message: error.message,
    });
  };

  return (
    <Form {...form}>
      {/* Show root errors */}
      {errors.root && (
        <Alert variant="destructive">
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}

      {/* Form fields */}
    </Form>
  );
}
```

---

## React Router Patterns

### Rule 1: Type-Safe Route Definitions

```typescript
// Define route constants
export const routes = {
  home: '/',
  dashboard: '/app/dashboard',
  deposit: '/app/deposit',
  withdraw: '/app/withdraw',
  positions: '/app/positions',
  profile: '/app/profile',
  referrals: '/app/referrals',
} as const;

type RouteKey = keyof typeof routes;
type RoutePath = typeof routes[RouteKey];
```

### Rule 2: Protected Routes Pattern

```typescript
import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  redirectPath?: string;
}

const ProtectedRoute = ({
  isAuthenticated,
  redirectPath = '/'
}: ProtectedRouteProps) => {
  if (!isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
};

// Usage
<Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
  <Route path="/app/dashboard" element={<Dashboard />} />
  <Route path="/app/positions" element={<Positions />} />
</Route>
```

### Rule 3: Type-Safe Navigation

```typescript
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

function MyComponent() {
  const navigate = useNavigate();

  // Type-safe navigation
  const goToDashboard = () => {
    navigate(routes.dashboard);
  };

  // With state
  const goToProfile = () => {
    navigate(routes.profile, {
      state: { from: routes.dashboard }
    });
  };

  // Programmatic navigation with search params
  const goToPositions = () => {
    navigate({
      pathname: routes.positions,
      search: '?filter=active',
    });
  };
}
```

### Rule 4: URL Search Params

```typescript
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';

const searchParamsSchema = z.object({
  filter: z.enum(['active', 'closed', 'all']).default('all'),
  sort: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().min(1).default(1),
});

function PositionsList() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse and validate search params
  const params = searchParamsSchema.parse({
    filter: searchParams.get('filter'),
    sort: searchParams.get('sort'),
    page: searchParams.get('page'),
  });

  // Update search params
  const handleFilterChange = (filter: string) => {
    setSearchParams({ ...params, filter });
  };

  return (
    <div>
      {/* Use params */}
      <p>Current filter: {params.filter}</p>
    </div>
  );
}
```

### Rule 5: Dynamic Route Params

```typescript
import { useParams } from 'react-router-dom';
import { z } from 'zod';

const paramsSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

function UserProfile() {
  const params = useParams();

  // Validate params
  const { userId } = paramsSchema.parse(params);

  const { data, isLoading } = useQuery({
    queryKey: ['users', userId],
    queryFn: () => fetchUser(userId),
  });

  // ...
}
```

---

## shadcn/ui Component Usage

### Rule 1: Consistent Component Imports

```typescript
// Always import from @/components/ui
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
```

### Rule 2: Use Component Variants

```typescript
// Button variants
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Button sizes
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon /></Button>
```

### Rule 3: Accessible Dialog Patterns

```typescript
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

function DeleteConfirmDialog({ onConfirm, itemName }: Props) {
  const [open, setOpen] = useState(false);

  const handleConfirm = () => {
    onConfirm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">Delete</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <DialogDescription>
            This will permanently delete {itemName}. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Rule 4: Toast Notifications

```typescript
import { toast } from 'sonner';

// Success toast
toast.success('Settings saved successfully');

// Error toast
toast.error('Failed to save settings', {
  description: 'Please try again later',
});

// Loading toast
const toastId = toast.loading('Saving settings...');
// Later...
toast.success('Settings saved', { id: toastId });

// Custom toast
toast.custom((t) => (
  <div className="bg-white p-4 rounded-lg shadow-lg">
    <p>Custom toast content</p>
    <button onClick={() => toast.dismiss(t)}>Dismiss</button>
  </div>
));
```

### Rule 5: Form Integration

```typescript
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

function ExampleForm() {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Text input */}
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Select */}
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Checkbox */}
        <FormField
          control={form.control}
          name="termsAccepted"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Accept terms and conditions</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}
```

---

## State Management

### Rule 1: Local State with useState

```typescript
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  // Functional updates for state that depends on previous state
  const increment = () => setCount(prev => prev + 1);

  return <button onClick={increment}>Count: {count}</button>;
}
```

### Rule 2: Complex State with useReducer

```typescript
import { useReducer } from 'react';

interface State {
  count: number;
  error: string | null;
  isLoading: boolean;
}

type Action =
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'reset' }
  | { type: 'setError'; error: string }
  | { type: 'setLoading'; isLoading: boolean };

const initialState: State = {
  count: 0,
  error: null,
  isLoading: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment':
      return { ...state, count: state.count + 1, error: null };
    case 'decrement':
      return { ...state, count: state.count - 1, error: null };
    case 'reset':
      return initialState;
    case 'setError':
      return { ...state, error: action.error };
    case 'setLoading':
      return { ...state, isLoading: action.isLoading };
    default:
      return state;
  }
}

function ComplexCounter() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div>
      <p>Count: {state.count}</p>
      {state.error && <p className="text-red-500">{state.error}</p>}
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </div>
  );
}
```

### Rule 3: Context for Shared State

```typescript
import { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContext {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContext | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (user: User) => setUser(user);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

### Rule 4: localStorage Sync

```typescript
import { useState, useEffect } from 'react';

function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  };

  return [storedValue, setValue] as const;
}

// Usage
function Settings() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Toggle theme
    </button>
  );
}
```

---

## Animation Patterns

### Rule 1: Framer Motion Basic Animations

```typescript
import { motion } from 'framer-motion';

function AnimatedCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="card"
    >
      Content
    </motion.div>
  );
}
```

### Rule 2: Reusable Animation Variants

```typescript
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

function StaggeredList({ items }: Props) {
  return (
    <motion.ul variants={staggerContainer} initial="initial" animate="animate">
      {items.map((item) => (
        <motion.li key={item.id} variants={fadeInUp}>
          {item.name}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### Rule 3: AnimatePresence for Conditional Rendering

```typescript
import { AnimatePresence, motion } from 'framer-motion';

function Modal({ isOpen, onClose, children }: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 flex items-center justify-center"
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

### Rule 4: Gesture Animations

```typescript
import { motion } from 'framer-motion';

function DraggableCard() {
  return (
    <motion.div
      drag
      dragConstraints={{ left: -100, right: 100, top: -100, bottom: 100 }}
      dragElastic={0.2}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="card cursor-grab active:cursor-grabbing"
    >
      Drag me!
    </motion.div>
  );
}
```

---

## 3D Graphics with React Three Fiber

### Rule 1: Basic Scene Setup

```typescript
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

function Scene() {
  return (
    <div className="w-full h-screen">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <OrbitControls />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} />
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="hotpink" />
        </mesh>
      </Canvas>
    </div>
  );
}
```

### Rule 2: Type-Safe Three.js Objects

```typescript
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function RotatingCube() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta;
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="orange" />
    </mesh>
  );
}
```

### Rule 3: Performance Optimization

```typescript
import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';

function Model() {
  // Preload model
  useGLTF.preload('/models/scene.gltf');

  const { nodes, materials } = useGLTF('/models/scene.gltf');

  // Memoize complex geometries
  const geometry = useMemo(
    () => new THREE.SphereGeometry(1, 32, 32),
    []
  );

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial {...materials.default} />
    </mesh>
  );
}
```

### Rule 4: Responsive 3D Canvas

```typescript
import { Canvas } from '@react-three/fiber';
import { useThree } from '@react-three/fiber';

function ResponsiveScene() {
  const { viewport } = useThree();

  return (
    <mesh scale={viewport.width / 10}>
      <boxGeometry />
      <meshStandardMaterial />
    </mesh>
  );
}

function App() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 75 }}
      dpr={[1, 2]} // Responsive pixel ratio
    >
      <ResponsiveScene />
    </Canvas>
  );
}
```

---

## Code Review Checklist

### Before Submitting PR

**TypeScript:**
- [ ] No implicit `any` types
- [ ] All error handling uses proper type guards
- [ ] External data validated with Zod schemas
- [ ] TypeScript compilation passes (`pnpm typecheck`)

**React Patterns:**
- [ ] Proper use of hooks (no hooks in conditionals/loops)
- [ ] Memoization used where appropriate (`useMemo`, `useCallback`)
- [ ] Event handlers are properly typed
- [ ] No memory leaks (cleanup in `useEffect`)

**TanStack Query:**
- [ ] Consistent query key structure
- [ ] Proper error handling in queries/mutations
- [ ] Loading states handled
- [ ] Query invalidation on mutations

**Forms:**
- [ ] Zod schemas defined for all forms
- [ ] Form errors displayed properly
- [ ] Submit button disabled during submission
- [ ] Success/error feedback with toasts

**Routing:**
- [ ] Routes use constants (not hardcoded strings)
- [ ] Protected routes implement auth checks
- [ ] 404 page handles unknown routes

**Accessibility:**
- [ ] All interactive elements are keyboard accessible
- [ ] ARIA labels on icon-only buttons
- [ ] Focus management in modals/dialogs
- [ ] Color contrast meets WCAG AA standards

**Performance:**
- [ ] Images are optimized and lazy-loaded
- [ ] Heavy components use React.lazy
- [ ] No unnecessary re-renders (use React DevTools Profiler)
- [ ] Large lists use virtualization if needed

**Code Quality:**
- [ ] ESLint passes (`pnpm lint`)
- [ ] Prettier formatting applied (`pnpm format.fix`)
- [ ] No console.log in production code (use console.error/warn)
- [ ] Tests written for critical logic (`pnpm test`)

---

## Testing Guidelines

### Rule 1: Component Testing with Vitest

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Rule 2: Testing with TanStack Query

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

describe('useUser', () => {
  it('fetches user data', async () => {
    const { result } = renderHook(() => useUser('123'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ id: '123', name: 'John' });
  });
});
```

### Rule 3: Snapshot Testing

```typescript
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

describe('Card', () => {
  it('matches snapshot', () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
        </CardHeader>
      </Card>
    );

    expect(container).toMatchSnapshot();
  });
});
```

### Rule 4: Testing Forms

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('shows validation errors for invalid email', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'invalid-email');
    await user.tab(); // Trigger blur

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });
});
```

---

## Quick Reference

### Common Imports Template

```typescript
// React
import { useState, useEffect, useMemo, useCallback } from 'react';

// React Router
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

// TanStack Query
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Forms
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

// Animation
import { motion, AnimatePresence } from 'framer-motion';

// 3D
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
```

### Error Boundary Template

```typescript
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="text-gray-600">{this.state.error?.message}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

---

**Remember**: These guidelines are living documents. Update them as the project evolves and new patterns emerge. Consistency is key to maintaining code quality.