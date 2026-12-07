import { allocateSequentialNumber } from "@/modules/codes/sequence";

export async function nextOrderNumber(): Promise<string> {
  const prefix = "ZR-";
  return allocateSequentialNumber({
    name: prefix,
    prefix,
    pad: 2,
    latest: async (tx) => {
      const rows = await tx.customerOrder.findMany({
        where: { number: { startsWith: prefix } },
        select: { number: true },
      });
      let best: string | null = null;
      let max = 0;
      for (const row of rows) {
        const value = Number.parseInt(row.number.slice(prefix.length), 10);
        if (Number.isFinite(value) && value > max) {
          max = value;
          best = row.number;
        }
      }
      return best;
    },
  });
}
