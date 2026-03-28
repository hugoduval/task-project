import { createRouter, createWebHistory } from 'vue-router'
import TasksView from '@/views/TasksView.vue'
import CalendarView from '@/views/CalendarView.vue'
import DayPlannerView from '@/views/DayPlannerView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'tasks',
      component: TasksView,
    },
    {
      path: '/calendar',
      name: 'calendar',
      component: CalendarView,
    },
    {
      path: '/planner',
      name: 'planner',
      component: DayPlannerView,
    },
  ],
})

export default router
