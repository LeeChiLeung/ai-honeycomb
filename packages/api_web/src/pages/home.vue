<template>
  <div class="home">
    <PublicNavbar :show-landing-anchors="!hasCustomHome" @navigate-section="scrollToSection" />

    <main v-if="hasCustomHome" class="custom-home-main">
      <section class="custom-home-card" aria-label="站点首页内容">
        <SafeContentPreview
          :value="systemConfig.config.homeContent"
          format="markdown"
          editor-id="home-content-preview"
        />
      </section>
    </main>

    <template v-else>
      <main class="main pagePadding">
        <section class="introDuction" aria-label="产品介绍">
          <span class="head">全部官方渠道 · 稳定可信赖</span>
          <h1>企业级AI API中转</h1>
          <p>直连主流大模型官方 API</p>
          <p>质量优先、稳定优先，让你的业务零风险接入 AI 能力，享受官方批量折扣价格</p>
          <div class="btnBox ac jc">
            <t-button
              theme="primary"
              shape="round"
              size="large"
              class="btn"
              :aria-label="(isLoggedIn ? '进入控制台 ' : '免费试用 ') + systemConfig.systemName"
              @click="gotoStart"
            >
              {{ isLoggedIn ? "进入控制台" : "免费试用" }}
            </t-button>
            <t-button theme="default" variant="outline" shape="round" size="large" class="btn" aria-label="查看接入文档" @click="openDocs">
              查看文档
            </t-button>
          </div>
        </section>
        <section class="dataBox" aria-label="平台数据">
          <div class="head ac jb" role="list" aria-label="核心指标">
            <div class="item fc" v-for="(i, index) in dataItem" :key="index" role="listitem">
              <span class="title">{{ i.title }}</span>
              <strong class="number">{{ i.number }}</strong>
            </div>
          </div>
          <div class="cardInfo" role="list" aria-label="产品特性">
            <article class="itemCard fc jb" v-for="(item, index) in cardItems" :key="index" role="listitem">
              <div class="headIcon">
                <img :src="item.icon" :alt="item.title + ' 图标'" width="40" height="40" />
              </div>
              <div class="itemContent">
                <h3 class="title">{{ item.title }}</h3>
                <p class="content">{{ item.content }}</p>
              </div>
              <div class="fotterData">{{ item.fotterData }}</div>
            </article>
          </div>
        </section>
      </main>

      <div class="backWhite">
        <section id="models" class="modelList pagePadding" aria-label="支持的模型列表">
          <h2 class="modelHeadTitle">覆盖主流模型 持续更新</h2>
          <p class="modelContent">实时同步官方最新版本，模型上线即同步，无需等待</p>
          <div class="tabList ac jc" role="tablist" aria-label="模型分类">
            <span
              class="itemTab"
              :class="{ active: activeTag == item.value }"
              v-for="item in modelTabList"
              :key="item.value"
              role="tab"
              :aria-selected="activeTag == item.value"
              @click="activeTag = item.value"
            >
              {{ item.label }}
            </span>
          </div>
          <div class="allModels" role="tabpanel">
            <article class="itemModel fc" v-for="(item, index) in filteredModels" :key="index" :aria-label="item.name">
              <div class="fc headBottom">
                <div class="ac modelTitle">
                  <span class="icon" aria-hidden="true"></span>
                  <h3 class="title">{{ item.name }}</h3>
                </div>
                <div class="itemTag ac">
                  <t-tag v-for="tag in item.tags" :key="tag" color="white">{{ tag }}</t-tag>
                </div>
              </div>
              <div class="fc priceBox">
                <del class="originalPrice" aria-label="官方原价">{{ item.originalPrice }}</del>
                <span class="discountPrice" aria-label="中转折扣价">{{ item.discountPrice }}</span>
              </div>
              <t-button theme="success" variant="outline" :aria-label="'立即使用 ' + item.name" @click="gotoStart">
                立即使用
              </t-button>
            </article>
          </div>
        </section>
        <section class="dataInfo pagePadding" aria-label="平台真实数据">
          <h2 class="headTitle">数据说话</h2>
          <p class="headDesc">我们只统计真实运行数据，从不虚标</p>
          <div class="infoGrid" role="list">
            <div class="fc infoList" v-for="(item, index) in dataInfoList" :key="index" style="gap: 8px" role="listitem">
              <strong class="info">{{ item.info }}</strong>
              <span class="title">{{ item.title }}</span>
              <p class="content">{{ item.content }}</p>
            </div>
          </div>
        </section>
      </div>

      <section class="accessBox pagePadding" aria-label="快速接入指南">
        <h2 class="headTitle">5分钟完成接入 兼容 OpenAI SDK</h2>
        <p class="headDesc">不需要学习新的 SDK，不需要修改业务逻辑，只需两行改动</p>
        <div class="accessSteps ac jb" role="list" aria-label="接入步骤">
          <div class="step" role="listitem">
            <div class="stepTitle">Step 1</div>
            <h3 class="stepDesc">注册并获取 API Key</h3>
            <p class="stepInfo">注册账号，获得控制台权限后即可生成专属 API Key</p>
          </div>
          <div class="stepArrow" aria-hidden="true"><img :src="chevronRight" alt="" /></div>
          <div class="step" role="listitem">
            <div class="stepTitle">Step 2</div>
            <h3 class="stepDesc">替换 base_url</h3>
            <p class="stepInfo">将你的代码中的 base_url 替换为平台地址，其他参数不变</p>
          </div>
          <div class="stepArrow" aria-hidden="true">
            <img :src="chevronRight" alt="" />
          </div>
          <div class="step" role="listitem">
            <div class="stepTitle">Step 3</div>
            <h3 class="stepDesc">开始调用</h3>
            <p class="stepInfo">用 OpenAI SDK 或兼容工具直接调用，无需额外开发</p>
          </div>
        </div>
        <div class="code-demo" aria-label="代码示例">
          <pre aria-label="Python OpenAI SDK 接入示例">
<span style="color:#999"># Python · OpenAI SDK</span>
from openai import OpenAI
client = OpenAI(api_key="sk-你的-api-key", base_url="{{ systemConfig.apiBaseUrl }}")
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello!"}]
)
print(response.choices[0].message.content)
          </pre>
        </div>
      </section>

      <section id="pricing" class="priceTrend pagePadding" aria-label="价格对比表">
        <div class="head fc jc ac">
          <h2 class="headTitle">透明定价 官方折扣直达</h2>
          <p class="headDesc">按量付费，无月租，无最低消费，余额永久有效</p>
        </div>
        <div class="priceBody">
          <t-table row-key="model" :data="tableData" :columns="columns" bordered lazy-load>
            <template #lessRatio="{ row }">
              <t-tag theme="success" variant="light">节省{{ row.lessRatio }}%</t-tag>
            </template>
            <template #officialInputPrice="{ row }">
              <del class="delCls">￥{{ row.officialInputPrice }}/M</del>
            </template>
            <template #inputPrice="{ row }">
              <span class="realCls">￥{{ row.inputPrice }}/M</span>
            </template>
            <template #officialOutPrice="{ row }">
              <del class="delCls">￥{{ row.officialOutPrice }}/M</del>
            </template>
            <template #outPrice="{ row }">
              <span class="realCls">￥{{ row.outPrice }}/M</span>
            </template>
          </t-table>
        </div>
        <div style="text-align: center">
          价格实时与官方同步 · 汇率按当日结算 ·&nbsp;
          <button type="button" class="hrefClick" @click="gotoModels">查看完整价格表 →</button>
        </div>
      </section>

      <div class="whoUseBox pagePadding">
        <div class="headTitle">谁在用这个平台</div>
        <div class="headDesc">从个人开发者到大型企业，都在用 {{ systemConfig.systemName }} 降低成本、提升稳定性</div>
        <div class="useBody">
          <div class="itemUse fc jb" v-for="(item, index) in itemUseList" :key="index">
            <div class="icon">{{ item.icon }}</div>
            <div>
              <div class="title">{{ item.title }}</div>
              <div class="desc">{{ item.desc }}</div>
            </div>
            <div class="tag">{{ item.tag }}</div>
          </div>
        </div>
      </div>

      <section id="faq" class="faqBox pagePadding" aria-label="常见问题" itemscope itemtype="https://schema.org/FAQPage">
        <h2 class="faqTit">有疑问？这里有答案</h2>
        <div class="faqGrid">
          <article
            class="faqItem fc"
            v-for="(item, index) in quesList"
            :key="index"
            itemscope
            itemprop="mainEntity"
            itemtype="https://schema.org/Question"
          >
            <h3 class="ques" itemprop="name">{{ item.ques }}</h3>
            <div itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer">
              <p class="answer" itemprop="text">{{ item.answer }}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="ctaBanner" aria-label="立即开始">
        <div class="footerInfo">
          <h2 class="headTitle">{{ isLoggedIn ? "前往控制台管理密钥与用量" : "注册开始免费使用" }}</h2>
          <p class="headDesc">5分钟内完成接入，体验官方渠道的稳定与实惠</p>
          <div class="btnBox">
            <t-button
              theme="default"
              variant="outline"
              shape="round"
              size="large"
              class="btn cta-outline-btn"
              :aria-label="(isLoggedIn ? '进入控制台 ' : '免费注册 ') + systemConfig.systemName"
              @click="gotoStart"
            >
              {{ isLoggedIn ? "进入控制台" : "免费注册" }}
            </t-button>
            <t-button theme="primary" shape="round" size="large" class="btn" aria-label="查看 API 接入文档" @click="openDocs">
              接入文档
            </t-button>
          </div>
        </div>
      </section>
    </template>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import type { EnhancedTableProps } from "tdesign-vue-next";
import circuitBoard from "@/assets/home/circuitBoard.svg";
import fileCheck from "@/assets/home/fileCheck.svg";
import network from "@/assets/home/network.svg";
import routeSvg from "@/assets/home/route.svg";
import shieldAlert from "@/assets/home/shieldAlert.svg";
import ticket from "@/assets/home/ticket.svg";
import chevronRight from "@/assets/home/chevronRight.svg";
import PublicNavbar from "@/components/PublicNavbar.vue";
import SafeContentPreview from "@/components/SafeContentPreview.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import useSystemConfigStore from "@/stores/systemConfig";
import useUserStore from "@/stores/user";

const router = useRouter();
const systemConfig = useSystemConfigStore();
const userStore = useUserStore();

const isLoggedIn = computed(() => Boolean(userStore.token));
const hasCustomHome = computed(() => Boolean(systemConfig.homeContent));

const columns: EnhancedTableProps["columns"] = [
  { colKey: "model", width: "auto", title: "模型" },
  { colKey: "officialInputPrice", title: "官方输入价", width: "auto" },
  { colKey: "inputPrice", title: "中转输入价", width: "auto" },
  { colKey: "officialOutPrice", title: "官方输出价", width: "auto" },
  { colKey: "outPrice", title: "中转输出价", width: "auto" },
  { colKey: "lessRatio", title: "节省" },
];

const tableData = ref([
  { model: "GPT-4o", officialInputPrice: "0.018", inputPrice: "0.011", officialOutPrice: "0.072", outPrice: "0.044", lessRatio: "39" },
  { model: "Claude 3.7 Sonnet", officialInputPrice: "0.022", inputPrice: "0.015", officialOutPrice: "0.108", outPrice: "0.072", lessRatio: "33" },
  { model: "Gemini 2.5 Pro", officialInputPrice: "0.009", inputPrice: "0.006", officialOutPrice: "0.072", outPrice: "0.048", lessRatio: "33" },
  { model: "DeepSeek-R1", officialInputPrice: "0.004", inputPrice: "0.003", officialOutPrice: "0.016", outPrice: "0.012", lessRatio: "25" },
]);

const activeTag = ref("all");
const dataItem = ref([
  { title: "今日 API 调用量", number: "1,234,567", key: "apiNum" },
  { title: "支持接口类型", number: "文本 / 图片 / 视频", key: "modelNum" },
  { title: "30日可用率", number: "99.97%", key: "callRate" },
  { title: "平均响应延迟", number: "<180ms", key: "satisfaction" },
]);

const cardItems = [
  {
    icon: fileCheck,
    title: "官方授权 合规无忧",
    content: "所有模型均通过官方 API 合规接入，不做任何逆向工程和非授权破解，企业客户采购合规，不存在任何法律风险。",
    fotterData: "已获官方授权",
  },
  {
    icon: network,
    title: "企业级稳定性",
    content: "多节点负载均衡 + 自动故障转移，99.97% SLA 保障。官方接口稳定性远超逆向方案，不会因为官方反制而突然失效。",
    fotterData: "SLA 99.97%",
  },
  {
    icon: ticket,
    title: "官方折扣 直接让利",
    content: "通过官方批量采购获取折扣，折扣直接让利给用户，不赚价差套利，价格透明可查，可与官方定价直接对比。",
    fotterData: "最高节省 40%",
  },
  {
    icon: routeSvg,
    title: "零改造成本接入",
    content: "完全兼容 OpenAI SDK 接口规范，只需替换 base_url 和 API Key，现有代码无需任何改动，接入时间不超过5分钟。",
    fotterData: "兼容 OpenAI SDK",
  },
  {
    icon: shieldAlert,
    title: "数据安全 请求不留存",
    content: "所有 API 请求仅做转发，不存储任何用户请求内容和响应数据，保障企业数据安全与隐私合规要求。",
    fotterData: "数据不落地",
  },
  {
    icon: circuitBoard,
    title: "完善的用量管理",
    content: "实时用量统计、费用明细、密钥管理、用量限额，企业团队可精细化管控每个项目、每个成员的 API 消耗。",
    fotterData: "精细化管理",
  },
];

const modelTabList = ref([
  { label: "全部", value: "all" },
  { label: "OpenAI", value: "openai" },
  { label: "Anthropic", value: "anthropic" },
  { label: "Google", value: "google" },
  { label: "国产模型", value: "china" },
]);

const modelList = ref([
  { category: "openai", name: "GPT-4o", tags: ["多模态", "高可靠"], originalPrice: "¥1.00", discountPrice: "¥0.65" },
  { category: "openai", name: "GPT-4o mini", tags: ["高性价比", "低延迟"], originalPrice: "¥0.28", discountPrice: "¥0.18" },
  { category: "anthropic", name: "Claude 3.7 Sonnet", tags: ["代码强项", "长上下文"], originalPrice: "¥1.20", discountPrice: "¥0.80" },
  { category: "google", name: "Gemini 2.5 Pro", tags: ["超长上下文", "推理"], originalPrice: "¥1.00", discountPrice: "¥0.68" },
  { category: "china", name: "DeepSeek-R1", tags: ["深度推理", "中文优化"], originalPrice: "¥0.40", discountPrice: "¥0.30" },
  { category: "china", name: "Qwen-Max", tags: ["中文理解", "稳定输出"], originalPrice: "¥0.50", discountPrice: "¥0.36" },
  { category: "openai", name: "图片生成接口", tags: ["异步/同步", "原图返回"], originalPrice: "¥0.50", discountPrice: "¥0.35" },
  { category: "china", name: "视频生成接口", tags: ["异步任务", "状态查询"], originalPrice: "¥2.00", discountPrice: "¥1.40" },
]);

const filteredModels = computed(() =>
  activeTag.value === "all" ? modelList.value : modelList.value.filter((item) => item.category === activeTag.value),
);

const dataInfoList = [
  { info: "99.97%", title: "30日可用率", content: "官方接口稳定性保证" },
  { info: "<180ms", title: "平均响应延迟", content: "多节点智能路由" },
  { info: "180天+", title: "连续稳定运行", content: "高可用架构保障" },
  { info: "5000+", title: "企业与开发者用户", content: "覆盖 AI 应用、科研、内容创作" },
];

const itemUseList = computed(() => [
  {
    icon: "A",
    title: "AI 应用开发者",
    desc: "专注产品功能开发，API 稳定性和合规性交给我们。官方渠道不会因为风控限制突然失效，让你的产品持续稳定运行。",
    tag: "稳定可靠 · 合规接入 · 多模型切换",
  },
  {
    icon: "B",
    title: "企业内部系统",
    desc: "满足企业合规采购要求，统一管控各业务线 API 用量，多密钥权限隔离，费用明细清晰，轻松应对财务审计。",
    tag: "合规采购 · 密钥管理 · 用量统计",
  },
  {
    icon: "C",
    title: "AI 内容创作平台",
    desc: `${systemConfig.systemName} 生态支持文本、图片与视频生成工作流无缝接入，异步任务支持状态查询，大幅降低接入成本。`,
    tag: "多模态生成 · 异步任务 · 成本可控",
  },
  {
    icon: "D",
    title: "科研与实验室",
    desc: "按需取用，无最低消费门槛，支持多种模型灵活切换对比。研究人员可以专注实验设计，不被 API 管理问题分心。",
    tag: "按量付费 · 灵活切换 · 无门槛",
  },
]);

const quesList = ref([
  {
    ques: "和直接购买官方 API 有什么区别？",
    answer: "我们通过官方批量采购获取折扣并直接让利给用户，同时提供统一的密钥管理、多模型路由、图片/视频异步任务追踪与用量统计，省去分别对接多家上游的麻烦。",
  },
  {
    ques: "会有封号风险吗？",
    answer: "不会。我们只做官方渠道与授权供应商转发，不使用任何逆向工程或非授权接口，确保业务稳定可用。",
  },
  {
    ques: "我的请求内容会被存储吗？",
    answer: "不会。转发请求仅用于路由与状态追踪，只记录计费和运维所需的基础元数据，保障数据隐私。",
  },
  {
    ques: "支持哪些充值方式？余额会过期吗？",
    answer: "支持平台配置的在线充值与积分包充值，按实际用量扣费，用多少充多少。",
  },
  {
    ques: "图片和视频等异步任务如何查询结果？",
    answer: "提交图片或视频生成任务后，可通过控制台操作日志或携带 API Key 调用 /v1/tasks/:taskId 接口查询任务状态与最终媒体链接。",
  },
  {
    ques: "如何获取接入指南？",
    answer: "点击页面上的「接入文档」即可查阅完整接口说明；登录后可在控制台「管理Key」页面直接复制 API Base URL 和密钥。",
  },
]);

function gotoStart() {
  if (isLoggedIn.value) {
    router.push("/console/preview");
  } else {
    router.push({ path: "/login", query: { tab: "register" } });
  }
}

function gotoModels() {
  if (isLoggedIn.value) {
    router.push("/console/modelList");
  } else {
    router.push("/login");
  }
}

function openDocs() {
  window.open(systemConfig.docsUrl, "_blank", "noopener,noreferrer");
}

function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: clip;
  background-color: #e6f1ff;
  width: 100%;

  .custom-home-main {
    flex: 1;
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 32px 24px 56px;

    .custom-home-card {
      background: #ffffff;
      border-radius: 20px;
      border: 1px solid rgba(15, 23, 42, 0.06);
      padding: 32px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
    }
  }

  .pagePadding {
    padding: 0 15vw;
  }
  .main {
    .introDuction {
      text-align: center;
      margin: 6rem 0;
      p {
        font-size: 1.5rem;
        font-weight: 200;
      }
      h1 {
        font-size: 3rem;
        margin: 1.5rem 0 1rem;
      }
      .head {
        background-color: rgba($color: #000000, $alpha: 0.05);
        padding: 10px 24px;
        border-radius: 92px;
        font-size: 1.25rem;
        font-weight: 300;
      }
      .btnBox {
        gap: 10px;
        margin-top: 2rem;
      }
    }
    .dataBox {
      .head {
        background-color: #fff;
        padding: 2.5rem 5rem;
        border-radius: 1.5rem;
        .item {
          .title {
            font-size: 0.875rem;
            color: #414a53;
          }
          .number {
            font-size: 2rem;
            font-weight: 700;
          }
        }
      }
      .cardInfo {
        margin-top: 10px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        box-sizing: border-box;
        .itemCard {
          background-color: #fff;
          border-radius: 1.5rem;
          padding: 24px;
          .itemContent {
            margin: 30px 0;
            .title {
              font-size: 1.25rem;
              font-weight: 400;
              color: #000;
              margin-bottom: 10px;
            }
            .content {
              font-weight: 300;
              font-size: 0.875rem;
              color: rgba(65, 74, 83, 1);
            }
          }
          .fotterData {
            color: rgba(60, 184, 78, 1);
            font-size: 0.875rem;
            font-weight: 400;
          }
        }
      }
    }
  }

  .backWhite {
    background-color: #fff;
    padding-top: 5rem;
    margin-top: 5rem;
    .modelList {
      background-color: #fff;
      text-align: center;
      .modelHeadTitle {
        font-weight: 400;
        font-size: 2.5rem;
      }
      .modelContent {
        font-weight: 300;
        font-size: 0.875rem;
        margin: 1rem 0;
      }
      .tabList {
        gap: 10px;
        .itemTab {
          font-size: 0.875rem;
          color: rgba(17, 17, 17, 1);
          background-color: rgba(245, 246, 249, 1);
          border-radius: 40px;
          padding: 8px 16px;
          cursor: pointer;
          transition: all 0.3s;
        }
        .active {
          background-color: #000 !important;
          color: #fff !important;
        }
      }
      .allModels {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-top: 1rem;
        .itemModel {
          background-color: rgba(245, 246, 249, 1);
          border-radius: 24px;
          padding: 20px;
          gap: 20px;
          .headBottom {
            gap: 10px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.08);
            padding-bottom: 20px;
            .modelTitle {
              gap: 8px;
              .icon {
                border-radius: 100%;
                background-color: #fff;
                width: 40px;
                height: 40px;
                flex-shrink: 0;
              }
              .title {
                font-weight: 400;
                font-size: 1.125rem;
                text-align: left;
              }
            }
          }
          .priceBox {
            text-align: left;
            .originalPrice {
              text-decoration: line-through;
              color: #999;
              font-weight: 300;
              font-size: 0.875rem;
            }
            .discountPrice {
              font-weight: bold;
              font-size: 1.25rem;
            }
          }
        }
      }
    }
    .dataInfo {
      text-align: center;
      margin: 10rem 0;
      padding-bottom: 8rem;
      .infoGrid {
        margin-top: 5rem;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        .infoList {
          position: relative;
          &::after {
            height: 5rem;
            background-color: rgba(0, 0, 0, 0.08);
            content: "";
            width: 1px;
            position: absolute;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
          }
          &:last-child::after {
            display: none;
          }
          .info {
            font-size: 3rem;
            font-weight: 700;
          }
          .title {
            font-size: 1.125rem;
            font-weight: 400;
          }
          .content {
            color: rgba(65, 74, 83, 1);
            font-size: 0.875rem;
            font-weight: 300;
          }
        }
      }
    }
  }
  .accessBox {
    margin-top: 6rem;
    .accessSteps {
      margin-top: 3rem;
      gap: 40px;
      .step {
        .stepTitle {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #adaeb2;
        }
        .stepDesc {
          font-size: 1.5rem;
          font-weight: 400;
          color: #000;
        }
        .stepInfo {
          margin-top: 0.5rem;
          font-weight: 300;
          font-size: 0.875rem;
          color: #414a53;
        }
      }
      .stepArrow {
        font-size: 2rem;
        color: rgba(0, 0, 0, 0.08);
      }
    }
    .code-demo {
      margin-top: 5rem;
      background-color: rgba(245, 246, 249, 1);
      border-radius: 1.5rem;
      padding: 20px;
      overflow-x: auto;
      pre {
        font-family: "Source Code Pro", monospace;
        color: #333;
        line-height: 1.5;
        margin: 0;
      }
    }
  }
  .priceTrend {
    margin: 8rem 0;
    .hrefClick {
      background: transparent;
      border: none;
      padding: 0;
      font: inherit;
      color: #3cb84e;
      cursor: pointer;
      text-decoration: underline;
      &:hover {
        color: #44cf59;
      }
    }
    .priceBody {
      margin: 3rem 0;
    }
  }
  .whoUseBox {
    margin: 8rem 0;
    .useBody {
      margin-top: 3rem;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      .itemUse {
        background-color: #fff;
        border-radius: 1.5rem;
        border: 1px solid #fff;
        padding: 2rem;
        gap: 20px;
        .title {
          color: #090b08;
          font-size: 1.5rem;
          font-weight: bold;
        }
        .desc {
          font-size: 0.875rem;
          color: #414a53;
          margin-top: 0.5rem;
        }
        .tag {
          color: #3cb84e;
          font-size: 0.875rem;
        }
      }
    }
  }
  .faqBox {
    background-color: #fff;
    padding-top: 6rem;
    padding-bottom: 6rem;
    .faqTit {
      font-weight: 400;
      font-size: 2.5rem;
      position: relative;
      &::before {
        content: "FAQ";
        display: block;
        font-weight: 300;
        font-size: 0.875rem;
        position: absolute;
        bottom: 0;
        left: 0;
        transform: translateY(100%);
      }
    }
    .faqGrid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 3rem;
      margin-top: 2rem;
      .faqItem {
        .ques {
          font-family: PingFang SC;
          font-weight: 600;
          font-size: 1.125rem;
          line-height: 1.4;
        }
        .answer {
          margin-top: 1rem;
          font-weight: 400;
          font-size: 0.875rem;
          line-height: 22px;
          color: #1f1f33;
        }
      }
    }
  }
  .ctaBanner {
    background-color: #000;
    padding: 0 3rem;

    .footerInfo {
      color: #fff !important;
      border-bottom: 1px solid #ffffff1a;
      padding: 6rem 0;
      .headTitle,
      .headDesc {
        color: #fff !important;
      }
      .btnBox {
        text-align: center;
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 2rem;
      }
      .cta-outline-btn {
        color: #ffffff;
        border-color: rgba(255, 255, 255, 0.5);
        background: transparent;

        &:hover {
          background: rgba(255, 255, 255, 0.12);
        }
      }
    }
  }
  .headTitle {
    font-weight: 400;
    font-size: 2.5rem;
    color: #000;
    text-align: center;
  }
  .headDesc {
    margin-top: 5px;
    text-align: center;
    font-weight: 300;
    font-size: 0.875rem;
    color: #000;
  }
}

.btn {
  width: 10rem !important;
  height: 3.25rem !important;
  border-radius: 2rem !important;
}

@media (max-width: 1024px) {
  .home {
    .pagePadding {
      padding: 0 24px;
    }
    .main .dataBox .cardInfo,
    .backWhite .modelList .allModels,
    .backWhite .dataInfo .infoGrid,
    .whoUseBox .useBody,
    .faqBox .faqGrid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
}

@media (max-width: 640px) {
  .home {
    .custom-home-main {
      padding: 20px 14px 36px;

      .custom-home-card {
        padding: 20px;
      }
    }
    .main .dataBox .cardInfo,
    .backWhite .modelList .allModels,
    .backWhite .dataInfo .infoGrid,
    .whoUseBox .useBody,
    .faqBox .faqGrid {
      grid-template-columns: 1fr;
    }
  }
}
</style>
