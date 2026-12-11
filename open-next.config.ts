import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// 這個網站每次都即時讀資料庫（force-dynamic），不需要額外的快取設定
export default defineCloudflareConfig({});
