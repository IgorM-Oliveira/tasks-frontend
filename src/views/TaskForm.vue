<template>
  <div>
    <AppHeader />
    <div class="card">
      <h3 style="margin-top:0">{{ id ? 'Editar' : 'Nova' }} tarefa</h3>
      <form @submit.prevent="submit">
        <label>Título
          <input v-model.trim="form.title" required />
        </label>
        <label>Descrição
          <textarea v-model.trim="form.description"></textarea>
        </label>
        <label>Status
          <select v-model="form.status">
            <option value="pending">pending</option>
            <option value="in_progress">in_progress</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>Prioridade
          <select v-model="form.priority">
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </label>
        <label>Prazo
          <input v-model="form.due_date" placeholder="YYYY-MM-DD HH:mm:ss" />
        </label>
        <div class="actions">
          <button class="btn" :disabled="loading">{{ loading ? 'Salvando...' : 'Salvar' }}</button>
          <router-link class="btn secondary" :to="{ name: 'tasks' }">Cancelar</router-link>
        </div>
        <p class="error" v-if="error">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../api/axios';
import AppHeader from '../components/AppHeader.vue';

export default {
  components: { AppHeader },
  props: { id: { type: String, required: false } },
  data: () => ({
    form: { title:'', description:'', status:'pending', priority:'medium', due_date:'' },
    loading: false,
    error: ''
  }),
  created(){ if (this.id) this.load(); },
  methods: {
    async load(){
      try {
        const { data } = await api.get(`/tasks/${this.id}`);
        const t = data.data;
        this.form = {
          title: t.title || '',
          description: t.description || '',
          status: t.status || 'pending',
          priority: t.priority || 'medium',
          due_date: t.due_date ? t.due_date.replace('T', ' ').substring(0, 19) : ''
        };
      } catch { this.error = 'Falha ao carregar tarefa'; }
    },
    async submit(){
      this.loading = true; this.error = '';
      try {
        if (this.id) await api.put(`/tasks/${this.id}`, this.form);
        else await api.post('/tasks', this.form);
        this.$router.push({ name: 'tasks' });
      } catch(e){ this.error = e.response?.data?.message || 'Erro ao salvar'; }
      finally { this.loading = false; }
    }
  }
}
</script>
