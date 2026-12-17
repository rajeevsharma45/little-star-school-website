
const BASE_URL = "https://littlestarpublicschool.com";

export default function sitemap() {
  const routes = [
    {
      path: "",
      priority: 1.0,
      changeFrequency: "weekly",
    },
    {
      path: "/about",
      priority: 0.8,
      changeFrequency: "monthly",
    },
    {
      path: "/academics",
      priority: 0.8,
      changeFrequency: "monthly",
    },
    {
      path: "/admissions",
      priority: 0.9,
      changeFrequency: "monthly",
    },
    {
      path: "/our-team",
      priority: 0.7,
      changeFrequency: "monthly",
    },
    {
      path: "/campus-life",
      priority: 0.7,
      changeFrequency: "monthly",
    },
    {
      path: "/media",
      priority: 0.7,
      changeFrequency: "monthly",
    },
    {
      path: "/contact",
      priority: 0.7,
      changeFrequency: "monthly",
    },
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
