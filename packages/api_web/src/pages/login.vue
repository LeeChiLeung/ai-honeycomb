<template>
  <div class="loginContainer">
    <div class="loginLeft">
      <div class="loginHeader">
        <img class="loginLogo" :src="systemConfig.logoUrl" :alt="systemConfig.systemName + ' Logo'" @error="systemConfig.fallbackBrandImage" />
        <h1 class="loginTitle">
          {{ activeTab === "login" ? "登录到" : "注册" }}
          <br />
          {{ systemConfig.systemName }}
          <br />
          官方中转平台
        </h1>
      </div>
      <div class="tabBar">
        <span :class="['tabItem', { active: activeTab === 'login' }]" @click="activeTab = 'login'">登录</span>
        <span :class="['tabItem', { active: activeTab === 'register' }]" @click="activeTab = 'register'">注册</span>
      </div>
      <t-form v-show="activeTab === 'login'" ref="loginForm" :data="formData" :rules="formRules" @submit="onSubmit"
        class="loginForm" labelWidth="0">
        <t-form-item name="account">
          <t-input v-model="formData.account" placeholder="请输入手机号/邮箱" size="large">
            <template #prefixIcon>
              <i-user />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="password">
          <t-input v-model="formData.password" type="password" placeholder="请输入密码" size="large">
            <template #prefixIcon>
              <i-lock />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="captcha">
          <div class="captchaRow f">
            <t-input v-model="formData.captcha" placeholder="请输入右侧验证码" size="large" style="width: 200px">
              <template #prefixIcon>
                <i-shield />
              </template>
            </t-input>
            <div class="codeWrapper" @click="refreshCaptcha" :class="{ loading: captchaLoading }">
              <div class="code" v-html="svg"></div>
              <div class="codeRefreshMask">
                <t-loading size="small" v-if="captchaLoading" />
                <span v-else class="refreshHint">点击刷新</span>
              </div>
            </div>
          </div>
        </t-form-item>
        <t-form-item>
          <div class="btn jb ac">
            <t-checkbox v-model="rememberMe">记住账号</t-checkbox>
            <div class="migrate" @click="forgotPasswordShow = true">
              <span>忘记密码</span>
            </div>
          </div>
        </t-form-item>
        <t-form-item>
          <t-button theme="primary" type="submit" block size="large">登录</t-button>
        </t-form-item>
      </t-form>
      <t-form v-show="activeTab === 'register'" ref="registerForm" :data="registerData" :rules="registerRules"
        @submit="onRegister" class="loginForm" labelWidth="0">
        <t-form-item name="phone">
          <t-input v-model="registerData.phone" placeholder="请输入手机号码" size="large">
            <template #prefixIcon>
              <i-phone />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="username">
          <t-input v-model="registerData.username" placeholder="请输入昵称" size="large">
            <template #prefixIcon>
              <i-user />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="password">
          <t-input v-model="registerData.password" type="password" placeholder="请输入密码" size="large">
            <template #prefixIcon>
              <i-lock />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="confirmPassword">
          <t-input v-model="registerData.confirmPassword" type="password" placeholder="请再次输入密码" size="large">
            <template #prefixIcon>
              <i-lock />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item name="verificationCode">
          <div class="captchaRow f">
            <t-input clearable v-model="registerData.verificationCode" placeholder="请输入短信验证码" size="large"
              style="flex: 1">
              <template #prefixIcon>
                <i-shield />
              </template>
            </t-input>
            <t-popup :visible="popupVisible" @visible-change="onPopupVisibleChange" placement="bottom"
              :overlay-inner-style="{ padding: 0 }">
              <template #content>
                <div ref="codeBoxRef"></div>
              </template>
              <t-button variant="outline" size="large" :disabled="countdown > 0" style="flex: 0 0 120px">
                {{ countdown > 0 ? `${countdown}s 后重试` : "获取验证码" }}
              </t-button>
            </t-popup>
          </div>
        </t-form-item>
        <t-form-item>
          <t-button theme="primary" type="submit" block size="large">注册</t-button>
        </t-form-item>
      </t-form>
      <div class="loginFooter">
        <div class="loginLinks">
          <router-link to="/">返回首页</router-link>
          <router-link to="/about">关于我们</router-link>
          <a :href="systemConfig.docsUrl" target="_blank" rel="noopener noreferrer">接入文档</a>
        </div>
        <p class="loginCopyright">{{ systemConfig.footerText }}</p>
      </div>
    </div>
    <div class="loginRight"></div>

    <t-dialog v-model:visible="forgotPasswordShow" header="忘记密码" :footer="false" width="440px" @close="onForgotDialogClose">
      <t-form ref="forgotForm" :data="forgotData" :rules="forgotRules" @submit="onForgotSubmit" labelWidth="0" style="padding: 8px 0">
        <t-form-item name="phone">
          <t-input v-model="forgotData.phone" placeholder="请输入手机号" size="large">
            <template #prefixIcon><i-phone /></template>
          </t-input>
        </t-form-item>
        <t-form-item name="verificationCode">
          <div class="captchaRow f">
            <t-input clearable v-model="forgotData.verificationCode" placeholder="请输入短信验证码" size="large" style="flex: 1">
              <template #prefixIcon><i-shield /></template>
            </t-input>
            <t-popup :visible="forgotPopupVisible" @visible-change="onForgotPopupVisibleChange" placement="bottom" :overlay-inner-style="{ padding: 0 }">
              <template #content>
                <div ref="forgotCodeBoxRef"></div>
              </template>
              <t-button variant="outline" size="large" :disabled="forgotCountdown > 0" style="flex: 0 0 120px">
                {{ forgotCountdown > 0 ? `${forgotCountdown}s 后重试` : "接收验证码" }}
              </t-button>
            </t-popup>
          </div>
        </t-form-item>
        <t-form-item name="newPassword">
          <t-input v-model="forgotData.newPassword" type="password" placeholder="请输入新密码" size="large">
            <template #prefixIcon><i-lock /></template>
          </t-input>
        </t-form-item>
        <t-form-item name="confirmPassword">
          <t-input v-model="forgotData.confirmPassword" type="password" placeholder="请再次输入新密码" size="large">
            <template #prefixIcon><i-lock /></template>
          </t-input>
        </t-form-item>
        <t-form-item>
          <t-button theme="primary" type="submit" block size="large" :loading="forgotLoading">重置密码</t-button>
        </t-form-item>
      </t-form>
    </t-dialog>
  </div>
</template>

<script setup lang="ts">
import axios from "@/utils/axios";
import { ref, reactive, onMounted, nextTick, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSms } from "@/utils/useSms";
import type { FormRules, SubmitContext, FormInstanceFunctions } from "tdesign-vue-next";
import { MessagePlugin } from "tdesign-vue-next";
import userstore from "@/stores/user";
import useSystemConfigStore from "@/stores/systemConfig";
const { token, userInfo } = storeToRefs(userstore());
const systemConfig = useSystemConfigStore();
const route = useRoute();
const activeTab = ref<"login" | "register">(route.query.tab === "register" ? "register" : "login");
watch(
  () => route.query.tab,
  (tab) => {
    if (tab === "register" || tab === "login") activeTab.value = tab;
  },
);
const formData = reactive({
  account: localStorage.getItem("savedAccount") ?? "",
  password: localStorage.getItem("savedPassword") ?? "",
  captcha: "",
});
const router = useRouter();
const rememberMe = ref(localStorage.getItem("rememberMe") === "true");
const formRules: FormRules = {
  account: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  captcha: [{ required: true, message: "请输入验证码", trigger: "blur" }],
};
const svg = ref();
const captcha = ref();
const captchaLoading = ref(false);
async function refreshCaptcha() {
  if (captchaLoading.value) return;
  captchaLoading.value = true;
  try {
    const { data } = await axios.get("/other/getCaptcha");
    if (typeof data?.svg !== "string" || !data.captcha) {
      throw new Error("验证码响应格式错误");
    }
    const mainColor = getComputedStyle(document.body).color;
    svg.value = data.svg
      .replace(/width="[^"]*"/, "")
      .replace(/height="[^"]*"/, "")
      .replace("<svg", '<svg style="width:100%;height:100%;"')
      .replace(/fill="(?!none")[^"]*"/g, `fill="${mainColor}"`)
      .replace(/fill:\s*(?!none)[^;"]*;/g, `fill:${mainColor};`)
      .replace(/stroke="[^"]*"/g, `stroke="${mainColor}"`)
      .replace(/stroke:\s*[^;"]*;/g, `stroke:${mainColor};`);
    captcha.value = data.captcha;
  } catch {
    svg.value = "";
    captcha.value = "";
    MessagePlugin.error("验证码加载失败，请点击刷新");
  } finally {
    formData.captcha = "";
    captchaLoading.value = false;
  }
}

onMounted(async () => {
  if (token.value) {
    router.push("/console/preview");
  } else {
    refreshCaptcha();
  }
});
function onSubmit({ validateResult }: SubmitContext) {
  if (validateResult === true) {
    axios
      .post("/user/login", {
        userName: formData.account,
        password: formData.password,
        captcha: formData.captcha,
        originalCaptcha: captcha.value,
      })
      .then(({ data }) => {
        if (rememberMe.value) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("rememberMe", "true");
          localStorage.setItem("savedAccount", formData.account);
          localStorage.setItem("savedPassword", formData.password);
        } else {
          sessionStorage.setItem("token", data.token);
          localStorage.removeItem("rememberMe");
          localStorage.removeItem("savedAccount");
          localStorage.removeItem("savedPassword");
        }
        token.value = data.token;
        userInfo.value.info = data.info;
        MessagePlugin.success("登录成功");
        router.push("/console/preview");
      })
      .catch((err) => {
        MessagePlugin.error(err?.message ?? "登录失败");
        refreshCaptcha();
        formData.captcha = "";
      });
  }
}
const registerData = ref({
  phone: "",
  username: "",
  password: "",
  confirmPassword: "",
  verificationCode: "",
});

const registerRules: any = {
  phone: [
    { required: true, message: "请输入手机号码", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" },
  ],
  verificationCode: [{ required: true, message: "请输入短信验证码", trigger: "blur" }],
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 2, max: 20, message: "用户名长度为 2-20 个字符", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码至少 6 位", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入密码", trigger: "blur" },
    {
      validator: (val: string) => {
        if (val !== registerData.value.password) {
          return { result: false, message: "两次输入的密码不一致", type: "error" as const };
        }
        return { result: true, type: "success" as const };
      },
      trigger: "blur",
    },
  ],
};
const codeBoxRef = ref<HTMLElement | null>(null);
const { getSmsFn, countdown } = useSms(codeBoxRef);
const forgotCodeBoxRef = ref<HTMLElement | null>(null);
const { getSmsFn: getForgotSmsFn, countdown: forgotCountdown } = useSms(forgotCodeBoxRef, "ForgotSmsTimeOut", { isForget: 1 });

const popupVisible = ref(false);
async function onPopupVisibleChange(visible: boolean) {
  popupVisible.value = visible;
  if (visible) {
    await nextTick();
    getSmsFn(registerData.value.phone);
  }
}

function onRegister({ validateResult }: SubmitContext) {
  if (validateResult === true) {
    axios
      .post("/user/register", {
        phone: registerData.value.phone,
        userName: registerData.value.username,
        password: registerData.value.password,
        verificationCode: registerData.value.verificationCode,
      })
      .then(() => {
        MessagePlugin.success("注册成功，请登录");
        activeTab.value = "login";
      })
      .catch((err: any) => {
        MessagePlugin.error(err?.message ?? "注册失败");
      });
  }
}
// 忘记密码
const forgotPasswordShow = ref(false);
const forgotLoading = ref(false);
const forgotForm = ref<FormInstanceFunctions>();
const forgotPopupVisible = ref(false);
const forgotData = ref({
  phone: "",
  verificationCode: "",
  newPassword: "",
  confirmPassword: "",
});
const forgotRules: any = {
  phone: [
    { required: true, message: "请输入手机号码", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" },
  ],
  verificationCode: [{ required: true, message: "请输入短信验证码", trigger: "blur" }],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, message: "密码至少 6 位", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入新密码", trigger: "blur" },
    {
      validator: (val: string) => {
        if (val !== forgotData.value.newPassword) {
          return { result: false, message: "两次输入的密码不一致", type: "error" as const };
        }
        return { result: true, type: "success" as const };
      },
      trigger: "blur",
    },
  ],
};
async function onForgotPopupVisibleChange(visible: boolean) {
  forgotPopupVisible.value = visible;
  if (visible) {
    await nextTick();
    getForgotSmsFn(forgotData.value.phone);
  }
}
function onForgotDialogClose() {
  forgotData.value = { phone: "", verificationCode: "", newPassword: "", confirmPassword: "" };
  forgotForm.value?.reset();
}
function onForgotSubmit({ validateResult }: SubmitContext) {
  if (validateResult === true) {
    forgotLoading.value = true;
    axios
      .post("/user/forgotPassword", {
        phone: forgotData.value.phone,
        verificationCode: forgotData.value.verificationCode,
        newPassword: forgotData.value.newPassword,
        confirmPassword: forgotData.value.confirmPassword,
      })
      .then(() => {
        MessagePlugin.success("密码重置成功，请重新登录");
        forgotPasswordShow.value = false;
        onForgotDialogClose();
      })
      .catch((err: any) => {
        MessagePlugin.error(err?.message ?? "密码重置失败");
      })
      .finally(() => {
        forgotLoading.value = false;
      });
  }
}
</script>

<style lang="scss" scoped>
.loginContainer {
  display: flex;
  height: 100vh;
  width: 100%;
  overflow: hidden;

  .loginLeft {
    background-color: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    position: relative;
    flex: 0 0 480px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: 48px 80px 24px;
    overflow-y: auto;
    scrollbar-gutter: stable;

    .loginHeader {
      margin-bottom: 40px;

      .loginLogo {
        display: block;
        width: 52px;
        height: 52px;
        object-fit: contain;
        margin-bottom: 16px;
      }

      .loginTitle {
        font-size: 36px;
        font-weight: 700;
        line-height: 1.4;
        overflow-wrap: anywhere;
        margin: 0 0 8px;
        color: var(--td-text-color-primary);
      }
    }

    .loginForm {
      width: 100%;
      min-height: 380px;

      :deep(.t-form__item) {
        margin-bottom: 24px;
      }

      .captchaRow {
        gap: 12px;

        :deep(.t-input__wrap) {
          flex: 1;
        }

        .codeWrapper {
          position: relative;
          flex: 0 0 120px;
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          user-select: none;
          border: 1.5px solid var(--td-component-border);
          background: var(--td-bg-color-container);
          transition:
            border-color 0.2s,
            box-shadow 0.2s;

          &:hover {
            border-color: var(--td-brand-color);
            box-shadow: 0 0 0 2px var(--td-brand-color-light);

            .codeRefreshMask {
              opacity: 1;
            }
          }

          &.loading {
            pointer-events: none;
            opacity: 0.7;
          }

          .code {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;

            :deep(svg) {
              width: 100%;
              height: 100%;
              display: block;
            }
          }

          .codeRefreshMask {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0, 0, 0, 0.35);
            opacity: 0;
            transition: opacity 0.2s;
            border-radius: 4px;

            .refreshHint {
              color: #fff;
              font-size: 12px;
              font-weight: 500;
              letter-spacing: 0.5px;
            }
          }
        }
      }

      .btn {
        width: 100%;

        .migrate {
          font-size: 13px;
          cursor: pointer;
        }
      }
    }

    .tabBar {
      display: flex;
      gap: 24px;
      margin-bottom: 28px;

      .tabItem {
        font-size: 16px;
        font-weight: 500;
        color: var(--td-text-color-secondary);
        cursor: pointer;
        padding-bottom: 6px;
        border-bottom: 2px solid transparent;
        transition:
          color 0.2s,
          border-color 0.2s;

        &.active {
          color: var(--td-brand-color);
          border-bottom-color: var(--td-brand-color);
        }

        &:hover:not(.active) {
          color: var(--td-text-color-primary);
        }
      }
    }

    .loginFooter {
      margin-top: auto;
      padding-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .loginLinks {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
      font-size: 12px;

      a {
        color: var(--td-text-color-secondary);
        text-decoration: none;

        &:hover {
          color: var(--td-text-color-primary);
        }
      }
    }

    .loginCopyright {
      color: var(--td-text-color-placeholder);
      font-size: 12px;
      margin: 0;
      white-space: pre-line;
      word-break: break-word;
      line-height: 1.5;
    }
  }

  .loginRight {
    flex: 1;
    background-image: url("@/assets/bg.png");
    background-size: cover;
  }
}
</style>
