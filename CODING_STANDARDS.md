# Frontend Coding Standards & Best Practices

## Overview

This document outlines the coding standards and best practices for the BitFlux application to prevent common errors and maintain code quality.

**Tech Stack:**
- Vite + React 19 + TypeScript
- TanStack Query for data fetching
- React Router for routing
- Zod for validation
- React Hook Form for forms
- shadcn/ui for components
- Tailwind CSS for styling
- Vitest for testing

---

## Table of Contents

1. [Pre-Development Checklist](#pre-development-checklist)
2. [TypeScript Standards](#typescript-standards)
3. [React & Hooks Standards](#react--hooks-standards)
4. [Component Standards](#component-standards)
5. [Styling Standards](#styling-standards)
6. [API & Data Fetching Standards](#api--data-fetching-standards)
7. [Form Standards](#form-standards)
8. [Routing Standards](#routing-standards)
9. [Testing Standards](#testing-standards)
10. [Git & Commit Standards](#git--commit-standards)
11. [Common Pitfalls to Avoid](#common-pitfalls-to-avoid)

---

## Pre-Development Checklist

Before starting any new feature:

- [ ] Pull latest changes from main branch
- [ ] Run `pnpm typecheck` to ensure no existing type errors
- [ ] Run `pnpm dev` to verify the app runs locally
- [ ] Create a feature branch with descriptive name (e.g., `feature/user-authentication`, `fix/deposit-validation`)
- [ ] Review relevant sections in [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md)

---

## TypeScript Standards

### 1. Never Use `any` Type

Even though strict mode is disabled in tsconfig, always avoid `any`:

```typescript
// ❌ Bad
const data: any = await fetchData();
const items: any[] = [];

// ✅ Good
interface DataResponse {
  id: string;
  name: string;
  balance: number;
}

const data: DataResponse = await fetchData();
const items: DataItem[] = [];
```

### 2. Use Type Inference When Obvious

```typescript
// ❌ Bad - Redundant type annotation
const name: string = 'John';
const count: number = 0;

// ✅ Good - Type is inferred
const name = 'John';
const count = 0;

// ✅ Good - Explicit when not obvious
const user: User | null = null;
```

### 3. Define Proper Interfaces and Types

```typescript
// ✅ Use interfaces for objects
interface User {
  id: string;
  name: string;
  email: string;
}

// ✅ Use type aliases for unions, intersections, primitives
type Status = 'active' | 'pending' | 'closed';
type ID = string | number;
type UserWithRole = User & { role: string };
```

### 4. Use Enums for Related Constants

```typescript
// ✅ Good - Easy to maintain and type-safe
enum TransactionType {
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  TRADE = 'trade',
}

// Usage
const type: TransactionType = TransactionType.DEPOSIT;

// Alternative with const
const TransactionType = {
  DEPOSIT: 'deposit',
  WITHDRAW: 'withdraw',
  TRADE: 'trade',
} as const;

type TransactionType = typeof TransactionType[keyof typeof TransactionType];
```

### 5. Always Type Function Parameters and Return Values

```typescript
// ❌ Bad
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ Good
interface Item {
  price: number;
  quantity: number;
}

function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

### 6. Use Type Guards for Error Handling

```typescript
// ✅ Always use proper type guards
try {
  await riskyOperation();
} catch (error: unknown) {
  // Type guard
  if (error instanceof Error) {
    console.error('Operation failed:', error.message);
    toast.error(error.message);
  } else {
    console.error('Unknown error:', error);
    toast.error('An unexpected error occurred');
  }
}
```

### 7. Remove Unused Variables and Imports

```typescript
// ❌ Bad - Unused variables
const [user, setUser] = useState<User>();
const handleClick = () => {}; // Never used
import { Button, Card } from '@/components/ui'; // Card is unused

// ✅ Good - Only declare what you use
const [user, setUser] = useState<User>();
// Use both user and setUser

import { Button } from '@/components/ui/button';
```

**IDE Tip:** Enable "Organize Imports" on save in your editor to auto-remove unused imports.

### 8. Use Path Aliases

```typescript
// ❌ Bad - Relative imports
import { Button } from '../../../components/ui/button';
import { formatDate } from '../../utils/date';

// ✅ Good - Use @ alias
import { Button } from '@/components/ui/button';
import { formatDate } from '@/utils/date';
```

---

## React & Hooks Standards

### 1. Declare Functions Before Using in Hooks

```typescript
// ❌ Bad - Function used before declaration
const MyComponent = () => {
  useEffect(() => {
    loadData(); // Error: Cannot access 'loadData' before initialization
  }, [loadData]);

  const loadData = useCallback(async () => {
    // fetch data
  }, []);
};

// ✅ Good - Declare before use
const MyComponent = () => {
  const loadData = useCallback(async () => {
    // fetch data
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);
};
```

### 2. Handle useEffect Dependencies Properly

```typescript
// ✅ Option 1: Include all dependencies
const MyComponent = () => {
  const userId = '123';

  const loadData = useCallback(async () => {
    const data = await fetchUser(userId);
  }, [userId]); // Include userId

  useEffect(() => {
    loadData();
  }, [loadData]); // Include loadData
};

// ✅ Option 2: Use inline function with all deps
const MyComponent = () => {
  const userId = '123';

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchUser(userId);
    };
    loadData();
  }, [userId]); // Only userId as dep

// ✅ Option 3: Intentionally run once (document why)
const MyComponent = () => {
  useEffect(() => {
    initializeApp();
    // Only run once on mount to initialize the app
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
```

### 3. Wrap Event Handlers in useCallback

Only when necessary (passed to child components or used in dependencies):

```typescript
// ✅ Wrap when passed to memoized child components
const ParentComponent = () => {
  const handleClick = useCallback(() => {
    console.log('clicked');
  }, []);

  return <MemoizedChild onClick={handleClick} />;
};

// ✅ No need to wrap if not passed down
const SimpleComponent = () => {
  const handleClick = () => {
    console.log('clicked');
  };

  return <button onClick={handleClick}>Click</button>;
};
```

### 4. Use useMemo for Expensive Computations

```typescript
// ✅ Good - Memoize expensive calculations
const ExpensiveComponent = ({ items }: Props) => {
  const sortedItems = useMemo(() => {
    return items.sort((a, b) => a.price - b.price);
  }, [items]);

  const totalPrice = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price, 0);
  }, [items]);

  return <div>{/* render */}</div>;
};
```

### 5. Proper Cleanup in useEffect

```typescript
// ✅ Always cleanup side effects
useEffect(() => {
  const controller = new AbortController();

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data', {
        signal: controller.signal,
      });
      const data = await response.json();
      setData(data);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Fetch error:', error);
      }
    }
  };

  fetchData();

  // Cleanup
  return () => {
    controller.abort();
  };
}, []);

// ✅ Cleanup for intervals/timeouts
useEffect(() => {
  const interval = setInterval(() => {
    checkStatus();
  }, 5000);

  return () => clearInterval(interval);
}, []);

// ✅ Cleanup for event listeners
useEffect(() => {
  const handleResize = () => {
    setWidth(window.innerWidth);
  };

  window.addEventListener('resize', handleResize);

  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, []);
```

### 6. Conditional Hooks Are Forbidden

```typescript
// ❌ Bad - Conditional hooks
const MyComponent = ({ shouldLoad }: Props) => {
  if (shouldLoad) {
    const data = useQuery(['data'], fetchData); // ERROR!
  }
};

// ✅ Good - Hooks at top level
const MyComponent = ({ shouldLoad }: Props) => {
  const { data } = useQuery({
    queryKey: ['data'],
    queryFn: fetchData,
    enabled: shouldLoad, // Use enabled option
  });
};
```

### 7. Use Custom Hooks for Reusable Logic

```typescript
// ✅ Extract reusable logic into custom hooks
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Usage
function SearchComponent() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    // This only runs 500ms after user stops typing
    performSearch(debouncedSearch);
  }, [debouncedSearch]);
}
```

---

## Component Standards

### 1. Component File Structure

```typescript
// ✅ Consistent order
import { useState, useEffect } from 'react'; // React imports first
import { useNavigate } from 'react-router-dom'; // Third-party hooks
import { useQuery } from '@tanstack/react-query'; // Third-party libraries

import { Button } from '@/components/ui/button'; // UI components
import { Card } from '@/components/ui/card';

import { formatDate } from '@/lib/utils'; // Local utilities
import { userSchema } from '@/schemas/user'; // Local modules

// Types/Interfaces
interface MyComponentProps {
  userId: string;
  onSuccess?: () => void;
}

// Component
export function MyComponent({ userId, onSuccess }: MyComponentProps) {
  // Hooks
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  });

  // Effects
  useEffect(() => {
    // ...
  }, []);

  // Handlers
  const handleClick = () => {
    setIsOpen(true);
  };

  // Early returns
  if (isLoading) return <div>Loading...</div>;
  if (!data) return <div>No data</div>;

  // Render
  return (
    <Card>
      <Button onClick={handleClick}>Click me</Button>
    </Card>
  );
}
```

### 2. Component Naming

```typescript
// ✅ Use PascalCase for components
export function UserProfile() {}
export function DashboardLayout() {}

// ✅ Use camelCase for utilities
export function formatCurrency() {}
export function validateEmail() {}

// ✅ Filename matches component name
// UserProfile.tsx
export function UserProfile() {}

// ❌ Bad - Inconsistent naming
export function user_profile() {} // Should be PascalCase
export default function () {} // Should be named
```

### 3. Props Interface Naming

```typescript
// ✅ Good - Clear naming convention
interface UserCardProps {
  user: User;
  onClick?: () => void;
}

export function UserCard({ user, onClick }: UserCardProps) {
  return <div onClick={onClick}>{user.name}</div>;
}

// ✅ Alternative - For simple components
export function SimpleCard({ title }: { title: string }) {
  return <div>{title}</div>;
}
```

### 4. Avoid Prop Drilling

```typescript
// ❌ Bad - Prop drilling through multiple levels
<GrandParent user={user}>
  <Parent user={user}>
    <Child user={user} />
  </Parent>
</GrandParent>

// ✅ Good - Use Context
const UserContext = createContext<User | null>(null);

<UserContext.Provider value={user}>
  <GrandParent>
    <Parent>
      <Child />
    </Parent>
  </GrandParent>
</UserContext.Provider>

// In Child component
const user = useContext(UserContext);
```

### 5. Destructure Props

```typescript
// ❌ Bad
function UserCard(props) {
  return <div>{props.user.name}</div>;
}

// ✅ Good
function UserCard({ user, onEdit, className }: UserCardProps) {
  return <div className={className}>{user.name}</div>;
}
```

### 6. Use Fragments Instead of Unnecessary Divs

```typescript
// ❌ Bad - Unnecessary wrapper div
return (
  <div>
    <Header />
    <Content />
  </div>
);

// ✅ Good - Use Fragment
return (
  <>
    <Header />
    <Content />
  </>
);

// ✅ Also good - When you need a key
return (
  <Fragment key={item.id}>
    <Header />
    <Content />
  </Fragment>
);
```

### 7. Lazy Load Heavy Components

```typescript
// ✅ Lazy load routes and heavy components
import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const Dashboard = lazy(() => import('./pages/app/Dashboard'));
const Positions = lazy(() => import('./pages/app/Positions'));

function App() {
  return (
    <Suspense fallback={<Skeleton className="w-full h-screen" />}>
      <Dashboard />
    </Suspense>
  );
}
```

---

## Styling Standards

### 1. Use Tailwind Classes Consistently

```typescript
// ✅ Good - Use Tailwind utility classes
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
  <h2 className="text-xl font-bold text-gray-900">Title</h2>
  <Button variant="outline" size="sm">Action</Button>
</div>

// ✅ Use cn() utility for conditional classes
import { cn } from '@/lib/utils';

<div className={cn(
  "flex items-center p-4",
  isActive && "bg-blue-50 border-blue-500",
  isDisabled && "opacity-50 cursor-not-allowed"
)}>
  Content
</div>
```

### 2. Extract Repeated Classes to Constants

```typescript
// ✅ Good - Reusable class strings
const cardClasses = "rounded-lg border bg-card text-card-foreground shadow-sm";
const buttonPrimaryClasses = "bg-primary text-primary-foreground hover:bg-primary/90";

<div className={cardClasses}>
  <button className={buttonPrimaryClasses}>Click</button>
</div>
```

### 3. Use CVA for Component Variants

```typescript
// ✅ Good - Use class-variance-authority for complex variants
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
}

function CustomButton({ variant, size, children }: ButtonProps) {
  return (
    <button className={buttonVariants({ variant, size })}>
      {children}
    </button>
  );
}
```

### 4. Responsive Design

```typescript
// ✅ Good - Mobile-first approach
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Content */}
</div>

// ✅ Responsive text sizes
<h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
  Responsive Heading
</h1>
```

---

## API & Data Fetching Standards

### 1. Always Use TanStack Query for Data Fetching

```typescript
// ❌ Bad - Manual fetch with useState
const [data, setData] = useState();
const [loading, setLoading] = useState(false);

useEffect(() => {
  setLoading(true);
  fetch('/api/data')
    .then(res => res.json())
    .then(setData)
    .finally(() => setLoading(false));
}, []);

// ✅ Good - Use TanStack Query
const { data, isLoading, error } = useQuery({
  queryKey: ['data'],
  queryFn: async () => {
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  },
});
```

### 2. Use Consistent Query Key Structure

```typescript
// ✅ Good - Organized query keys
export const queryKeys = {
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: UserFilters) => [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },
  positions: {
    all: ['positions'] as const,
    list: (status?: string) => [...queryKeys.positions.all, { status }] as const,
  },
};

// Usage
const { data } = useQuery({
  queryKey: queryKeys.users.detail(userId),
  queryFn: () => fetchUser(userId),
});
```

### 3. Validate API Responses with Zod

```typescript
// ✅ Good - Runtime validation
import { z } from 'zod';

const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  balance: z.number().min(0),
});

type User = z.infer<typeof userSchema>;

const { data } = useQuery({
  queryKey: ['user', userId],
  queryFn: async () => {
    const response = await fetch(`/api/users/${userId}`);
    const json = await response.json();
    return userSchema.parse(json); // Validates at runtime
  },
});
```

### 4. Handle Mutations Properly

```typescript
// ✅ Good - Proper mutation handling
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userData: UpdateUserInput) => {
      const response = await fetch(`/api/users/${userData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', variables.id] });

      toast.success('User updated successfully');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update user';
      toast.error(message);
    },
  });
}
```

### 5. Use Environment Variables for API URLs

```typescript
// ✅ Good - Use environment variables
const API_URL = import.meta.env.VITE_API_URL;
const WS_URL = import.meta.env.VITE_WS_URL;

// Type-safe env variables (in src/vite-env.d.ts)
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WS_URL: string;
}
```

---

## Form Standards

### 1. Always Use React Hook Form with Zod

```typescript
// ✅ Good - Schema-first forms
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const depositSchema = z.object({
  amount: z.number().min(10, 'Minimum deposit is $10').max(10000),
  method: z.enum(['card', 'bank', 'crypto']),
  termsAccepted: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms',
  }),
});

type DepositFormData = z.infer<typeof depositSchema>;

function DepositForm() {
  const form = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: 0,
      method: 'card',
      termsAccepted: false,
    },
  });

  const onSubmit = async (data: DepositFormData) => {
    try {
      await submitDeposit(data);
      toast.success('Deposit submitted successfully');
    } catch (error) {
      toast.error('Failed to submit deposit');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Form fields */}
      </form>
    </Form>
  );
}
```

### 2. Show Validation Errors

```typescript
// ✅ Always show field-level errors
<FormField
  control={form.control}
  name="email"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Email</FormLabel>
      <FormControl>
        <Input type="email" {...field} />
      </FormControl>
      <FormMessage /> {/* Shows validation error */}
    </FormItem>
  )}
/>

// ✅ Show form-level errors
{form.formState.errors.root && (
  <Alert variant="destructive">
    <AlertDescription>
      {form.formState.errors.root.message}
    </AlertDescription>
  </Alert>
)}
```

### 3. Disable Submit During Submission

```typescript
// ✅ Prevent double submissions
<Button
  type="submit"
  disabled={form.formState.isSubmitting}
>
  {form.formState.isSubmitting ? 'Submitting...' : 'Submit'}
</Button>
```

### 4. Reset Form After Submission

```typescript
const onSubmit = async (data: FormData) => {
  try {
    await submitData(data);
    form.reset(); // Reset to default values
    toast.success('Submitted successfully');
  } catch (error) {
    // Handle error
  }
};
```

---

## Routing Standards

### 1. Use Route Constants

```typescript
// ✅ Define routes in one place
export const routes = {
  home: '/',
  dashboard: '/app/dashboard',
  deposit: '/app/deposit',
  withdraw: '/app/withdraw',
  positions: '/app/positions',
  profile: '/app/profile',
} as const;

// Usage
import { routes } from '@/config/routes';

navigate(routes.dashboard); // Type-safe
```

### 2. Protected Route Pattern

```typescript
// ✅ Implement protected routes
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// In routes
<Route element={<ProtectedRoute />}>
  <Route path="/app/dashboard" element={<Dashboard />} />
  <Route path="/app/positions" element={<Positions />} />
</Route>
```

### 3. Type-Safe Navigation

```typescript
// ✅ Type-safe params
import { useParams } from 'react-router-dom';
import { z } from 'zod';

const paramsSchema = z.object({
  userId: z.string().uuid(),
});

function UserProfile() {
  const params = useParams();
  const { userId } = paramsSchema.parse(params);

  // userId is validated
}
```

---

## Testing Standards

### 1. Write Tests for Critical Logic

```typescript
// ✅ Test utility functions
import { describe, it, expect } from 'vitest';
import { formatCurrency } from './utils';

describe('formatCurrency', () => {
  it('formats USD correctly', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00');
  });

  it('handles negative values', () => {
    expect(formatCurrency(-500)).toBe('-$500.00');
  });
});
```

### 2. Test Component Rendering

```typescript
// ✅ Test component output
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click</Button>);

    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
```

### 3. Test Zod Schemas

```typescript
// ✅ Test validation schemas
import { describe, it, expect } from 'vitest';
import { userSchema } from './schemas';

describe('userSchema', () => {
  it('validates correct user data', () => {
    const validUser = {
      id: '123',
      name: 'John Doe',
      email: 'john@example.com',
    };

    expect(() => userSchema.parse(validUser)).not.toThrow();
  });

  it('rejects invalid email', () => {
    const invalidUser = {
      id: '123',
      name: 'John Doe',
      email: 'invalid-email',
    };

    expect(() => userSchema.parse(invalidUser)).toThrow();
  });
});
```

---

## Git & Commit Standards

### 1. Branch Naming

```bash
# ✅ Good branch names
feature/user-authentication
fix/deposit-validation-error
refactor/api-service-layer
docs/update-readme

# ❌ Bad branch names
test
fix-bug
updates
john-branch
```

### 2. Commit Messages

```bash
# ✅ Good commit messages
feat: add user authentication with JWT
fix: resolve deposit amount validation error
refactor: extract API calls to service layer
docs: update installation instructions
style: format code with prettier
test: add tests for user service

# ❌ Bad commit messages
fixed stuff
updates
wip
asdf
john's changes
```

**Format:** `<type>: <description>`

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting, missing semicolons, etc.
- `test`: Adding tests
- `chore`: Maintenance tasks

### 3. Before Committing

```bash
# Run these commands before committing
pnpm typecheck      # Check for type errors
pnpm format.fix     # Format code
pnpm test           # Run tests
pnpm build          # Verify build works
```

### 4. Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Type check passes
- [ ] Build succeeds
- [ ] Tested manually

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-reviewed the code
- [ ] Commented complex logic
- [ ] Updated documentation
- [ ] No console.logs left in code
```

---

## Common Pitfalls to Avoid

### 1. TypeScript Pitfalls

- ❌ Using `any` type
- ❌ Not typing function parameters/return values
- ❌ Ignoring TypeScript errors with `@ts-ignore`
- ❌ Not handling null/undefined
- ❌ Using type assertions without validation

### 2. React Pitfalls

- ❌ Functions used before declaration
- ❌ Missing dependencies in useEffect
- ❌ Not wrapping event handlers in useCallback when passed to children
- ❌ Not cleaning up side effects in useEffect
- ❌ Using hooks conditionally or in loops
- ❌ Modifying state directly instead of using setter
- ❌ Not handling loading and error states

### 3. Performance Pitfalls

- ❌ Creating functions/objects inside render
- ❌ Not using useMemo for expensive calculations
- ❌ Not lazy loading heavy components
- ❌ Rendering large lists without virtualization
- ❌ Not debouncing search inputs

### 4. Code Quality Pitfalls

- ❌ Console.logs in production code
- ❌ Unused imports/variables
- ❌ Missing error handling
- ❌ Hardcoded values instead of constants
- ❌ Deeply nested conditionals (>3 levels)
- ❌ Functions longer than 50 lines
- ❌ Components longer than 200 lines

### 5. Styling Pitfalls

- ❌ Inline styles instead of Tailwind classes
- ❌ Inconsistent spacing/sizing
- ❌ Not using design system colors
- ❌ Not considering mobile responsiveness
- ❌ Missing dark mode support

### 6. Form Pitfalls

- ❌ Not validating user input
- ❌ Not showing validation errors
- ❌ Not disabling submit during submission
- ❌ Not providing feedback after submission
- ❌ Not handling server-side validation errors

### 7. API Pitfalls

- ❌ Not validating API responses
- ❌ Not handling error responses
- ❌ Not showing loading states
- ❌ Not invalidating queries after mutations
- ❌ Hardcoded API URLs

---

## Development Workflow

### Daily Development

```bash
# 1. Start development
pnpm dev

# 2. Make changes

# 3. Check types as you go
pnpm typecheck

# 4. Before committing
pnpm format.fix
pnpm typecheck
pnpm test
pnpm build
```

### Available Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build
pnpm test             # Run tests
pnpm typecheck        # Check TypeScript errors
pnpm format.fix       # Format code with Prettier
```

### Useful VS Code Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Error Lens
- Pretty TypeScript Errors
- Auto Rename Tag
- Console Ninja

### VS Code Settings

Add to `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "explicit"
  },
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "typescript.preferences.preferTypeOnlyAutoImports": true
}
```

---

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [React 19 Documentation](https://react.dev)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zod Documentation](https://zod.dev)
- [React Hook Form](https://react-hook-form.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Guide](https://vitejs.dev/guide/)

---

## Contributing

1. Follow all standards in this document
2. Review [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md) for detailed patterns
3. Run pre-commit checks before submitting PR
4. Request code review from team members
5. Update documentation when adding new patterns

---

**Last Updated:** 2025-10-24
**Version:** 2.0.0