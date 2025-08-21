<template>
  <header class="card" style="display:flex;justify-content:space-between;align-items:center;">
    <div><strong>Tasks</strong></div>
    <div v-if="user">
      <strong>{{ user.name }}</strong>
      <span v-if="user.company"> — {{ user.company.name }}</span>
      <button class="btn secondary" @click="logout">Sair</button>
    </div>
  </header>
</template>

<script>
import api from '../api/axios';
export default {
  name: 'AppHeader',
  data: () => ({ user: null }),
  async created() {
    try {
      const { data } = await api.get('/auth/me');
      this.user = data;
    } catch {}
  },
  methods: {
    async logout(){
      try { await api.post('/auth/logout'); } catch {}
      localStorage.removeItem('token');
      this.$router.push({ name: 'login' });
    }
  }
}
</script>
