import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import user from "@/stores/user";
const routes: RouteRecordRaw[] = [
  {
    path: "/:catchAll(.*)",
    name: "404",
    meta: {
      title: "404",
    },
    component: () => import("@/pages/error/404.vue"),
  },
  {
    path: "/",
    component: () => import("@/pages/home.vue"),
  },
  {
    path: "/about",
    component: () => import("@/pages/about.vue"),
  },
  {
    path: "/agreement",
    component: () => import("@/pages/legal.vue"),
    meta: { legalType: "agreement" },
  },
  {
    path: "/privacy",
    component: () => import("@/pages/legal.vue"),
    meta: { legalType: "privacy" },
  },
  {
    path: "/login",
    component: () => import("@/pages/login.vue"),
  },
  {
    path: "/console",
    redirect: "/console/preview",
    component: () => import("@/pages/console.vue"),
    children: [
      {
        path: "/console/preview",
        component: () => import("@/views/preview/index.vue"),
      },
      {
        path: "/console/operationLog",
        component: () => import("@/views/operationLog/index.vue"),
      },
      {
        path: "/console/recharge",
        component: () => import("@/views/recharge/index.vue"),
      },
      {
        path: "/console/apiKey",
        component: () => import("@/views/apiKey/index.vue"),
      },
      {
        path: "/console/query",
        component: () => import("@/views/query/index.vue"),
      },
      {
        path: "/console/modelList",
        component: () => import("@/views/modelList/index.vue"),
      },
      {
        path: "/console/order",
        component: () => import("@/views/order/index.vue"),
      },
      {
        path: "/console/receipt",
        component: () => import("@/views/receipt/index.vue"),
      },
      {
        path: "/console/helper",
        component: () => import("@/views/helper/index.vue"),
      },
    ],
  },
];
const router = createRouter({
  history: createWebHistory(),
  routes,
});
const publicPaths = new Set(["/", "/login", "/about", "/agreement", "/privacy"]);

router.beforeEach((to, from, next) => {
  const { token, userInfo } = user();
  // 未登录仅允许访问公开页面
  if ((!token || !userInfo) && !publicPaths.has(to.path)) return next("/login");
  next();
});
export default router;
