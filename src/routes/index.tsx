import { createBrowserRouter, redirect, type RouteObject } from 'react-router';

import Root from './root/layout';
import AuthLayout from '@/routes/auth/layout';
import ErrorBoundary from '@/components/provider/error-boundary';
import Suspense from '@/components/ui/suspense';
import Onboarding from './onboarding/layout';

import {
  guestLoader,
  onboardingLoader,
  protectedLoader,
  requireBusinessLoader,
  stepFourLoader,
  stepThreeLoader,
} from './guards';

import DashboardOverview from './Dashboard';
import DashboardLayout from './Dashboard/layout';
import LoadErrorBoundary from '@/components/provider/load-error-boundary';

const routes: RouteObject[] = [
  {
    path: '/',
    Component: Root,
    ErrorBoundary,
    hydrateFallbackElement: <Suspense />,
    handle: {
      seo: {
        title: 'Oja Hub',
        description: 'Trade and connect with your customers.',
      },
    },
    children: [
      // PUBLIC LANDING PAGE (pre-rendered for SEO, see scripts/prerender.mjs)
      {
        index: true,
        lazy: async () => {
          const { default: Component } = await import('./landing');
          return { Component };
        },
        // Component: LandingPage,
        handle: {
          seo: {
            title: 'Run your market business from your phone',
            description:
              'Oja Hub keeps your products, stock, invoices and customers in one place.',
          },
        },
      },
      {
        path: 'about',
        lazy: async () => {
          const { default: Component } = await import('./landing/about');
          return { Component };
        },
      },
      // AUTHENTICATION
      {
        path: 'auth',
        Component: AuthLayout,
        loader: guestLoader,
        children: [
          {
            path: 'login',
            handle: {
              seo: {
                title: 'Oja Hub',
                description: 'Login to your account',
              },
            },
            lazy: async () => {
              const { default: Component } = await import('./auth/login');
              return { Component };
            },
          },
          {
            path: 'register',
            handle: {
              seo: {
                title: 'Oja Hub',
                description: 'create an account',
              },
            },
            lazy: async () => {
              const { default: Component } = await import('./auth/register');
              return { Component };
            },
          },
          {
            path: 'forgot-password',
            lazy: async () => {
              const { default: Component } =
                await import('./auth/forgot-password');
              return { Component };
            },
          },
          {
            path: 'verify',
            lazy: async () => {
              const { default: Component } = await import('./auth/verify');
              return { Component };
            },
          },
          {
            path: 'set-new-password',
            lazy: async () => {
              const { default: Component } =
                await import('./auth/set-new-password');
              return { Component };
            },
          },
        ],
      },

      // ONBOARDING
      {
        path: 'onboarding',
        Component: Onboarding,
        loader: onboardingLoader,
        children: [
          {
            index: true,
            loader: () => redirect('step-one'),
          },
          {
            path: 'step-one',
            lazy: async () => {
              const { default: Component } =
                await import('./onboarding/stepone');
              return { Component };
            },
          },
          {
            path: 'step-two',
            loader: requireBusinessLoader,
            lazy: async () => {
              const { default: Component } =
                await import('./onboarding/steptwo');
              return { Component };
            },
          },
          {
            path: 'step-three',
            loader: stepThreeLoader,
            lazy: async () => {
              const { default: Component } =
                await import('./onboarding/stepthree');
              return { Component };
            },
          },
          {
            path: 'step-four',
            loader: stepFourLoader,
            lazy: async () => {
              const { default: Component } =
                await import('./onboarding/stepfour');
              return { Component };
            },
          },
          // {
          //   path: 'success',
          //   lazy: async () => {
          //     const { default: Component } =
          //       await import('./onboarding/success');
          //     return { Component };
          //   },
          // },
          {
            path: 'expired',
            lazy: async () => {
              const { default: Component } =
                await import('./onboarding/expired');
              return { Component };
            },
          },
        ],
      },
      {
        path: 'payment',
        loader: onboardingLoader,
        children: [
          {
            path: 'callback',
            lazy: async () => {
              const { default: Component } = await import('./payment/callback');
              return { Component };
            },
          },
        ],
      },

      {
        path: 'pay/:token',
        lazy: async () => {
          const { default: Component } = await import('./pay');
          return { Component };
        },
        handle: {
          seo: {
            title: 'Pay your invoice',
            description: 'Pay your OjaHub invoice securely by bank transfer.',
          },
        },
      },
      // PROTECTED DASHBOARD ROUTES
      {
        loader: protectedLoader,
        ErrorBoundary: LoadErrorBoundary,
        children: [
          {
            Component: DashboardLayout,
            children: [
              {
                path: 'dashboard',
                Component: DashboardOverview,
              },

              // INVOICES
              {
                path: 'invoices',
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/invoices/invoicepage');
                      return { Component };
                    },
                  },
                  {
                    path: 'new',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/invoices/newinvoice');
                      return { Component };
                    },
                  },
                  {
                    path: 'new/review',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/invoices/reviewinvoice');
                      return { Component };
                    },
                  },
                  {
                    path: ':invoiceNo/ready',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/invoices/invoiceready');
                      return { Component };
                    },
                  },
                  {
                    path: ':invoiceNo',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/invoices/invoicedetail');
                      return { Component };
                    },
                  },
                ],
              },

              // CUSTOMERS
              {
                path: 'customers',
                children: [
                  // Customers homepage
                  {
                    index: true,
                    lazy: async () => {
                      const { default: Component } =
                        await import('@/features/customers/customers-page');
                      return { Component };
                    },
                  },

                  // Add customer
                  {
                    path: 'new',
                    lazy: async () => {
                      const { default: Component } =
                        await import('@/features/customers/customer-form-route');
                      return { Component };
                    },
                  },

                  // Edit customer
                  {
                    path: ':customerId/edit',
                    lazy: async () => {
                      const { default: Component } =
                        await import('@/features/customers/customer-form-route');
                      return { Component };
                    },
                  },

                  // Customer details
                  {
                    path: ':customerId',
                    lazy: async () => {
                      const { default: Component } =
                        await import('@/features/customers/customer-detail-route');
                      return { Component };
                    },
                  },
                ],
              },

              // PRODUCTS
              {
                path: 'products',
                lazy: async () => {
                  const { default: Component } =
                    await import('./Dashboard/products');
                  return { Component };
                },
              },
              {
                path: 'products/:productId',
                lazy: async () => {
                  const { default: Component } =
                    await import('@/features/products/product-details-page');
                  return { Component };
                },
              },
              {
                path: 'products/new',
                lazy: async () => {
                  const { default: Component } =
                    await import('@/features/products/add-product-page');
                  return { Component };
                },
              },
              {
                path: 'products/:productId/edit',
                lazy: async () => {
                  const { default: Component } =
                    await import('@/features/products/edit-product-page');
                  return { Component };
                },
              },
              {
                path: 'products/:productId/price-profile',
                lazy: async () => {
                  const { default: Component } =
                    await import('@/features/products/price-profile-page');
                  return { Component };
                },
              },
              {
                path: 'products/stock',
                lazy: async () => {
                  const { default: Component } =
                    await import('@/features/products/add-adjust-stock-page');
                  return { Component };
                },
              },

              // LOCATIONS
              {
                path: 'locations',
                lazy: async () => {
                  const { default: Component } =
                    await import('./Dashboard/locations');
                  return { Component };
                },
              },
              {
                path: 'locations/new',
                lazy: async () => {
                  const { default: Component } =
                    await import('../features/locations/new-location');
                  return { Component };
                },
              },
              {
                path: 'locations/:locationId',
                lazy: async () => {
                  const { default: Component } =
                    await import('../features/locations/details');
                  return { Component };
                },
              },

              // TRANSFERS
              {
                path: 'transfers',
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/transfers');
                      return { Component };
                    },
                  },
                  {
                    path: ':transferId',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/transfers/Details');
                      return { Component };
                    },
                  },

                  {
                    path: ':transferId/edit',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/transfers/new');
                      return { Component };
                    },
                  },

                  {
                    path: 'new',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/transfers/new');
                      return { Component };
                    },
                  },
                ],
              },

              // PAYMENTS
              {
                path: 'payments',
                lazy: async () => {
                  const { default: Component } =
                    await import('./Dashboard/payments');
                  return { Component };
                },
              },

              // SETTINGS
              {
                path: 'settings',
                lazy: async () => {
                  const { default: Component } =
                    await import('../features/settings');
                  return { Component };
                },
                children: [
                  {
                    index: true,
                    loader: () => redirect('/settings/business-profile'),
                  },
                  {
                    path: 'business-profile',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/business-profile');
                      return { Component };
                    },
                  },
                  {
                    path: 'billings',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/billings');
                      return { Component };
                    },
                  },
                  {
                    path: 'billings/change-plan',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/billings/change-plan');
                      return { Component };
                    },
                  },
                  {
                    path: 'payout',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/payout');
                      return { Component };
                    },
                  },
                  {
                    path: 'account-security',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/account-security');
                      return { Component };
                    },
                  },
                  {
                    path: 'account-security/change-password',
                    lazy: async () => {
                      const { default: Component } =
                        await import('../features/settings/account-security/change-password-page');
                      return { Component };
                    },
                  },
                ],
              },

              // SUPPORT
              // {
              //   path: 'support',
              //   lazy: async () => {
              //     const { default: Component } =
              //       await import('./Dashboard/support/helpLayout');
              //     return { Component };
              //   },
              // },
              // {
              //   path: 'support/:slug',
              //   children: [
              //     {
              //       index: true,
              //       loader: () => redirect('/settings/business-profile'),
              //     },
              //     {
              //       path: 'business-profile',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/business-profile');
              //         return { Component };
              //       },
              //     },
              //     {
              //       path: 'billings',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/billings');
              //         return { Component };
              //       },
              //     },
              //     {
              //       path: 'billings/change-plan',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/billings/change-plan');
              //         return { Component };
              //       },
              //     },
              //     {
              //       path: 'payout',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/payout');
              //         return { Component };
              //       },
              //     },
              //     {
              //       path: 'account-security',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/account-security');
              //         return { Component };
              //       },
              //     },
              //     {
              //       path: 'account-security/change-password',
              //       lazy: async () => {
              //         const { default: Component } =
              //           await import('../features/settings/account-security/change-password-page');
              //         return { Component };
              //       },
              //     },
              //   ],
              // },
              {
                path: 'support',
                children: [
                  {
                    index: true,
                    lazy: async () => {
                      const { default: Component } =
                        await import('./Dashboard/support');
                      return { Component };
                    },
                  },
                  {
                    path: ':slug',
                    lazy: async () => {
                      const { default: Component } =
                        await import('./Dashboard/support/helpLayout');
                      return { Component };
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

const router = createBrowserRouter(routes);

export default router;
