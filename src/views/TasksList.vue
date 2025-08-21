<script>
import api from '../api/axios';
import AppHeader from '../components/AppHeader.vue';

export default {
  components: { AppHeader },
  data: () => ({
    tasks: [],
    meta: null,
    page: 1,
    filters: { status: '', priority: '' },
    loading: false,
  }),
  created() {
    // lê ?status=&priority=&page= da URL
    const { status, priority, page } = this.$route.query;
    if (status) this.filters.status = status;
    if (priority) this.filters.priority = priority;
    if (page) this.page = Number(page) || 1;
    this.fetchTasks();
  },
  watch: {
    // quando filtros mudam, volta pra página 1 e sincroniza URL
    'filters.status'() { this.page = 1; this.syncRoute(); this.fetchTasks(); },
    'filters.priority'() { this.page = 1; this.syncRoute(); this.fetchTasks(); },
  },
  methods: {
    syncRoute() {
      this.$router.replace({
        name: 'tasks',
        query: { ...this.filters, page: this.page }
      }).catch(() => {});
    },
    async fetchTasks() {
      this.loading = true;
      try {
        const { data } = await api.get('/tasks', {
          params: { ...this.filters, page: this.page }
        });
        this.tasks = data.data;
        this.meta = data.meta || null; // usa meta.current_page / last_page
      } finally {
        this.loading = false;
      }
    },
    nextPage() {
      if (this.meta && this.meta.current_page < this.meta.last_page) {
        this.page = this.meta.current_page + 1;
        this.syncRoute(); this.fetchTasks();
      }
    },
    prevPage() {
      if (this.meta && this.meta.current_page > 1) {
        this.page = this.meta.current_page - 1;
        this.syncRoute(); this.fetchTasks();
      }
    },
    formatDate(iso){ return iso ? new Date(iso).toLocaleString() : '—'; },
    async complete(t){ await api.post(`/tasks/${t.id}/complete`); this.fetchTasks(); },
    async remove(t){ if (!confirm('Excluir tarefa?')) return; await api.delete(`/tasks/${t.id}`); this.fetchTasks(); },
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <div class="actions">
      <select v-model="filters.status">
        <option value="">Status (todos)</option>
        <option value="pending">Pendente</option>
        <option value="in_progress">Em andamento</option>
        <option value="done">Concluída</option>
      </select>
      <select v-model="filters.priority">
        <option value="">Prioridade (todas)</option>
        <option value="low">Baixa</option>
        <option value="medium">Média</option>
        <option value="high">Alta</option>
      </select>
      <router-link class="btn" :to="{ name:'task-new' }">+ Nova tarefa</router-link>
    </div>

    <table>
      <thead>
        <tr><th>Título</th><th>Status</th><th>Prioridade</th><th>Prazo</th><th></th></tr>
      </thead>
      <tbody>
        <tr v-for="t in tasks" :key="t.id">
          <td>{{ t.title }}</td>
          <td>{{ t.status }}</td>
          <td>{{ t.priority }}</td>
          <td>{{ formatDate(t.due_date) }}</td>
          <td>
            <router-link :to="{ name:'task-edit', params:{ id: t.id } }">Editar</router-link>
            <button class="btn secondary" v-if="t.status!=='done'" @click="complete(t)">Concluir</button>
            <button class="btn secondary" style="border-color:#ef4444;color:#ef4444" @click="remove(t)">Excluir</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="actions" v-if="meta">
      <button class="btn secondary" :disabled="meta.current_page<=1" @click="prevPage()">«</button>
      <span>{{ meta.current_page }} / {{ meta.last_page }}</span>
      <button class="btn secondary" :disabled="meta.current_page>=meta.last_page" @click="nextPage()">»</button>
    </div>
  </div>
</template>
