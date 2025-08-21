<template>
  <div class="card" style="max-width:420px;margin:48px auto;">
    <h2 style="margin-top:0">Login</h2>
    <form @submit.prevent="submit">
      <label>E-mail
        <input v-model.trim="email" type="email" required />
      </label>
      <label>Senha
        <input v-model.trim="password" type="password" required />
      </label>
      <button class="btn" :disabled="loading">{{ loading ? 'Entrando...' : 'Entrar' }}</button>
      <p class="error" v-if="error" style="margin-top:8px">{{ error }}</p>
    </form>
  </div>
</template>

<script>
import api from '../api/axios';
export default {
  data: () => ({ email: '', password: '', loading: false, error: '' }),
  methods: {
    async submit(){
      this.loading = true; this.error = '';
      try {
        const { data } = await api.post('/auth/login', { email: this.email, password: this.password });
        localStorage.setItem('token', data.access_token);
        this.$router.push({ name: 'tasks' });
      } catch (e) {
        this.error = e.response?.data?.message || 'Falha no login';
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>
