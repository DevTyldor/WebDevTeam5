import { createRouter, createWebHistory } from "vue-router";
import { useCurrentUser } from "../composables/useCurrentUser";
import HomePage from "../pages/HomePage.vue";
import { useAuth } from "../composables/useAuth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomePage,
    },
    {
      path: "/about",
      name: "about",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../pages/AboutPage.vue"),
    },
    {
      path: "/login",
      name: "Login",
      component: () => import("../pages/LoginPage.vue"),
    },
    {
      path: "/register",
      name: "Register",
      component: () => import("../pages/RegisterPage.vue"),
    },
    {
      path: "/sessions",
      name: "Game Sessions",
      component: () => import("../pages/game_sessions/SessionsListPage.vue"),
    },
    {
      path: "/new-session",
      name: "New Session",
      component: () => import("../pages/game_sessions/NewSessionPage.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/edit-session/:id",
      name: "Edit Session",
      component: () => import("../pages/game_sessions/EditSessionPage.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/session-signup/:id",
      name: "Session Signup",
      component: () => import("../pages/game_sessions/SessionSignupPage.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/view-session/:id",
      name: "Session Overview",
      component: () => import("../pages/game_sessions/ViewSessionPage.vue"),
    },
    {
      path: "/cancel-session/:id",
      name: "cancel-session",
      component: () => import("@/pages/game_sessions/CancelSessionPage.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/delete-session/:id",
      name: "delete-session",
      component: () => import("@/pages/game_sessions/DeleteSessionPage.vue"),
      meta: { requiresAuth: true, committeeOnly: true },
    },
    // Collections
    {
      path: "/collection",
      name: "Collection",
      component: () => import("../pages/collections/Collections.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/collection/shelves",
      name: "Shelves",
      component: () => import("../pages/collections/Shelves.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/collection/shelf/:id",
      name: "Shelf",
      component: () => import("../pages/collections/Shelf.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/collection/public-shelves",
      name: "Public Shelves",
      component: () => import("../pages/collections/PublicShelves.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/collection/public-shelf/:id",
      name: "Public Shelf",
      component: () => import("../pages/collections/PublicShelf.vue"),
      meta: { requiresAuth: true },
    },
    // Wishlist
    {
      path: "/wishlist",
      name: "Wishlist",
      component: () => import("../pages/wishlist/WishlistPage.vue"),
    },

    // Lending
    {
      path: "/lending",
      name: "Lending List",
      component: () => import("../pages/lending/LendingPage.vue"),
    },
    {
      path: "/lending/requests",
      name: "Lending Requests",
      component: () => import("../pages/lending/LendingRequestsPage.vue"),
    },
    {
      path: "/lending/loans",
      name: "Lending Loans",
      component: () => import("../pages/lending/LendingLoansPage.vue"),
    },
    {
      path: "/lending/new-box",
      name: "New Lending Box",
      component: () => import("../pages/lending/NewLendingBoxPage.vue"),
    },
  ],
});

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    committeeOnly?: boolean;
  }
}

router.beforeEach(async (to) => {
  const { isLoggedIn } = useAuth();
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth);

  if (requiresAuth && !isLoggedIn.value) {
    return { path: "/login", query: { redirect: to.fullPath } };
  }

  if (to.matched.some((r) => r.meta.committeeOnly)) {
    const { ensureCurrentUser, isCommittee } = useCurrentUser();
    await ensureCurrentUser();
    if (!isCommittee.value) return "/sessions";
  }
});

export default router;
