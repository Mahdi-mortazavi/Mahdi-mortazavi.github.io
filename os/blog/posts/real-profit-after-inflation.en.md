---
title: You made 20% profit. Can you still restock the shelf?
date: 2026-12-30
summary: When prices rise every month, the profit on the receipt and the profit in your pocket are different numbers. A worked example, and the formula behind Sooda.
tags: [Sooda, pricing, inflation]
cover: /images/blog/real-profit-after-inflation.webp
coverAlt: Sooda on a phone, calculating a selling price from cost and profit
---

A shopkeeper buys a shawl for 400,000 toman and sells it for 480,000. That is 20% profit, and the arithmetic is right. Three months passed between the two, though, and the wholesaler has a new price.

## Two kinds of profit

**Nominal profit** compares the selling price with what you paid. **Real profit** compares it with what the same item costs now. Only the second one tells you whether you can put the shelf back the way it was.

With prices rising 3.4% a month, the shawl costs this much to buy again after three months:

```text
400,000 × 1.034³ ≈ 442,203
```

The sale brought in 480,000. After restocking, about 37,800 is left, which is **8.55%** of the new cost. More than half of the profit on the receipt went into standing still.

## What price would have been right?

To keep a real 20%, start from the restock cost, not from the old one:

```text
442,203 × 1.20 ≈ 530,644
```

So the general rule is short. Take the cost, grow it by the monthly rate for as many months as your money takes to come back, then add your margin.

## The part people miss: when the money comes back

The same item at the same price can be a good sale or a bad one, depending on time. If you sell it the week you bought it, nominal and real profit are almost equal. If it sits for six months, or if you sell on instalments, the gap grows with every month.

It also means one inflation number does not fit every product. If your wholesaler has already told you the new price, use that. A known price beats any estimate.

## A calculator that does this

I built [Sooda](/p/sooda/) for exactly this moment. You enter a cost and a selling price, choose when the money comes back, and it shows the real profit next to the nominal one, with a suggested price. It works offline, in English and Persian, with no account and no tracking. You can [open it in the browser](https://mahdi-mortazavi.github.io/sooda/).

The 3.4% above is the example rate from Sooda's guide. Inflation changes, so set your own rate in Settings before you rely on the result.
