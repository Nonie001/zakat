import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"
import { SUBSCRIPTION_PLANS } from "@/lib/constants"

export function PricingSection() {
  const cards = SUBSCRIPTION_PLANS.flatMap((plan) => {
    const savings = (plan.price * 12) - plan.yearlyPrice
    const perMonth = Math.round(plan.yearlyPrice / 12)
    return [
      {
        id: `${plan.id}-monthly`,
        name: plan.name,
        cycle: "รายเดือน",
        price: plan.price,
        priceLabel: "/เดือน",
        subtitle: plan.description,
        features: plan.features,
        isPro: plan.id === "pro",
        isYearly: false,
        savingsText: null,
        perMonthText: null,
      },
      {
        id: `${plan.id}-yearly`,
        name: plan.name,
        cycle: "รายปี",
        price: plan.yearlyPrice,
        priceLabel: "/ปี",
        subtitle: plan.description,
        features: plan.features,
        isPro: plan.id === "pro",
        isYearly: true,
        savingsText: `ประหยัด ฿${savings.toLocaleString()}`,
        perMonthText: `เฉลี่ย ฿${perMonth}/เดือน`,
      },
    ]
  })

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
      {cards.map((card) => (
        <div
          key={card.id}
          className={`rounded-2xl p-6 bg-card transition-shadow ${
            card.isPro && card.isYearly
              ? "border-2 border-primary relative shadow-lg shadow-primary/10"
              : "border hover:shadow-md"
          }`}
        >
          {card.isPro && card.isYearly && (
            <Badge className="absolute -top-3 left-5">แนะนำ</Badge>
          )}

          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg">{card.name}</h3>
            <Badge variant="outline" className={`text-[10px] ${card.isYearly ? "bg-green-50 text-green-700 border-green-200" : ""}`}>
              {card.cycle}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>

          <div className="mt-4">
            <span className="text-3xl font-extrabold">
              ฿{card.price.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-sm ml-1">{card.priceLabel}</span>
          </div>

          {card.isYearly && (
            <div className="mt-1.5 space-y-0.5">
              <p className="text-xs text-muted-foreground">{card.perMonthText}</p>
              <p className="text-xs font-medium text-green-600">{card.savingsText}</p>
            </div>
          )}

          <ul className="mt-5 space-y-2.5">
            {card.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          <Button
            asChild
            variant={card.isPro && card.isYearly ? "default" : "outline"}
            className="w-full mt-6 rounded-xl h-10 text-sm"
          >
            <Link href="/login">เริ่มใช้งาน</Link>
          </Button>
        </div>
      ))}
    </div>
  )
}
