import Vue from 'vue';
import Router from 'vue-router';
import Login from './views/Login.vue';
import TasksList from './views/TasksList.vue';
import TaskForm from './views/TaskForm.vue';

Vue.use(Router);

const router = new Router({
  mode: 'history',
  routes: [
    { path: '/login', name: 'login', component: Login, meta: { guest: true } },
    { path: '/', redirect: '/tasks' },
    { path: '/tasks', name: 'tasks', component: TasksList, meta: { requiresAuth: true } },
    { path: '/tasks/new', name: 'task-new', component: TaskForm, meta: { requiresAuth: true } },
    { path: '/tasks/:id/edit', name: 'task-edit', component: TaskForm, props: true, meta: { requiresAuth: true } },
    { path: '*', redirect: '/tasks' }
  ],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.matched.some(r => r.meta.requiresAuth) && !token) {
    return next({ name: 'login' });
  }
  if (to.matched.some(r => r.meta.guest) && token) {
    return next({ name: 'tasks' });
  }
  next();
});

export default router;
