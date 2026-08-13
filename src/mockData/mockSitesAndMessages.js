export const initialSites = [
  {
    id: "65b9999999999abcdef99999",
    user_id: "65b1234567890abcdef12345",
    name: "Client WooCommerce Store",
    url: "https://clientstore.com",
    connection_type: "ssh",
    host: "192.168.1.50",
    port: 22,
    username: "deploy_user",
    auth_method: "password",
    wp_root_path: "/var/www/html/client-store",
    wp_cli_available: true,
    acf_active: true,
    connection_status: "connected",
    last_connected_at: "Just now",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
  },
  {
    id: "65b8888888888abcdef88888",
    user_id: "65b1234567890abcdef12345",
    name: "Staging Tech Blog",
    url: "https://staging.techblog.io",
    connection_type: "ssh",
    host: "192.168.1.52",
    port: 22,
    username: "wp_admin_dev",
    auth_method: "password",
    wp_root_path: "/var/www/html/staging-blog",
    wp_cli_available: true,
    acf_active: false,
    connection_status: "connected",
    last_connected_at: "2 hrs ago",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20"
  }
];

export const initialMessages = {
  "65b9999999999abcdef99999": [
    {
      id: "msg_101",
      sender: "assistant",
      text: "Connected to **Client WooCommerce Store** via SSH (`/var/www/html/client-store`).\n\n✅ **WP-CLI Available** | ✅ **ACF Active**\n\nReady to assist with blog posts, product catalog updates, or plugin management. What would you like to do?",
      timestamp: "10:30 AM",
      attachments: []
    },
    {
      id: "msg_102",
      sender: "user",
      text: "Can you analyze this hero section banner for our upcoming summer collection sale?",
      timestamp: "10:32 AM",
      attachments: [
        {
          id: "att_01",
          name: "summer_sale_banner.png",
          size: "1.4 MB",
          previewUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80"
        }
      ]
    },
    {
      id: "msg_103",
      sender: "assistant",
      text: "I've reviewed `summer_sale_banner.png`! Visual contrast is great. Shall I upload this to your WordPress Media Library at `/var/www/html/client-store`?",
      timestamp: "10:33 AM",
      attachments: []
    }
  ],
  "65b8888888888abcdef88888": [
    {
      id: "msg_201",
      sender: "assistant",
      text: "Connected to **Staging Tech Blog** (`/var/www/html/staging-blog`). WP-CLI is verified.",
      timestamp: "09:15 AM",
      attachments: []
    }
  ]
};
