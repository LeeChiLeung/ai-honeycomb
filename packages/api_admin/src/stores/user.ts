export default defineStore("user", () => {
  const token = ref(localStorage.getItem("token") || sessionStorage.getItem("token"));

  const clearToken = () => {
    token.value = null;
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    // 清理旧版 Pinia 持久化插件保存的登录状态。
    localStorage.removeItem("user");
  };

  const setToken = (value: string, rememberMe: boolean) => {
    clearToken();
    token.value = value;
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("token", value);
  };

  return { token, clearToken, setToken };
});
