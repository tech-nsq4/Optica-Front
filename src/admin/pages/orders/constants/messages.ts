export const MSG_TEMPLATES = [
  {
    key: "late",
    label: "تأخير التسليم",
    body: (name: string, id: string, branch: string) =>
      `مرحبًا ${name}، طلبك ${id} في مرحلة الجودة والتركيب وسيكون جاهزًا اليوم مساءً. ${branch}.`,
  },
  {
    key: "ready",
    label: "النظارة جاهزة",
    body: (name: string, id: string, branch: string) =>
      `مرحبًا ${name}، نظارتك جاهزة للاستلام! يُرجى التفضل إلى ${branch} بأي وقت يناسبك. طلب ${id}.`,
  },
  {
    key: "confirm",
    label: "تأكيد الطلب",
    body: (name: string, id: string, branch: string) =>
      `مرحبًا ${name}، تم استلام طلبك ${id} بنجاح في ${branch}. سنُبلّغك فور الجاهزية.`,
  },
  {
    key: "custom",
    label: "رسالة مخصصة",
    body: () => "",
  },
];
