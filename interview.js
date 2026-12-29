// Suggested interview answers for the synthetic NextGen project.
const interviewSections = [
  [
    "Your work in simple words",
    [
      [
        "What problem does NextGen solve?",
        "Pharmaceutical distributors can have excess stock approaching expiry in one warehouse while another warehouse has demand. NextGen compares feasible ways to reduce the expected loss, including transfers and supplier returns. It helps a manager see the evidence and trade-offs before making a decision."
      ],
      [
        "Who is a distributor and how is it different from a manufacturer?",
        "A manufacturer produces medicines and releases them into the supply chain. A distributor purchases or receives medicines, stores them and supplies pharmacies, hospitals or other authorised customers. For example, a manufacturer might make an antibiotic while Shree Pharma distributes its packs across Bengaluru and Mysuru."
      ],
      [
        "What does a write-off mean here?",
        "A write-off is the accounting recognition that inventory has lost its recoverable value. If expired packs have a carrying value of ₹25 each and 500 packs cannot be recovered, the illustrative exposure is ₹12,500. Actual accounting treatment depends on the company’s valuation and recovery policies."
      ],
      [
        "Why can a profitable distributor still lose money on expiry?",
        "A business can sell many packs overall while particular batches remain unsold in specific locations. Cash is tied up in that stock and expiry may eliminate its recoverable value. Looking at total sales alone can hide this local risk."
      ],
      [
        "Give us the NextGen pitch in one minute.",
        "NextGen helps pharmaceutical distributors identify stock likely to expire and compare ways to reduce the loss. It considers batches, expected demand, transport and supplier returns, then explains the projected trade-offs. The current website demonstrates this with synthetic data and browser calculations."
      ]
    ]
  ],
  [
    "Expiry and inventory decisions",
    [
      [
        "What is a batch and why does it matter?",
        "A batch identifies a group produced under defined conditions and is tracked by a batch or lot number. Packs from a given batch normally share the labelled expiry date for that product. Different batches of the same medicine may expire on different dates, so decisions must retain batch identity."
      ],
      [
        "Can two packs from the same batch have different expiry dates?",
        "Normally the labelled expiry is common to a batch of a given product. An apparent mismatch should be checked against labels and source records before any action. Separate packaging or product records can require more precise identification, and a batch number alone may not be globally unique."
      ],
      [
        "What is FEFO and how does it help?",
        "First Expiry, First Out means selecting eligible stock with the earliest expiry first. If two saleable batches are available, the earlier-expiring one is generally picked first. Customer shelf-life requirements, quarantine and other restrictions still apply."
      ],
      [
        "How do you decide which stock is at risk?",
        "Estimate how much eligible stock will remain after expected demand up to the last acceptable sale date. Account for earlier-priority stock, reservations and relevant incoming supply in a production model. The demo uses simplified independent batch estimates, so competing batches can change the result."
      ],
      [
        "What happens to expired or damaged stock?",
        "Exclude expired, damaged and quarantined stock from sale and transfer recommendations. Route it through the organisation’s authorised review and disposal or return process. A financial benefit cannot override a quality restriction."
      ],
      [
        "How is the net benefit calculated?",
        "Compare the expected loss without action with the loss after the proposed action, then subtract incremental costs. If an action avoids ₹12,500 of projected loss and costs ₹600, its projected net benefit is ₹11,900. The estimate depends on saleability, demand and cost assumptions."
      ],
      [
        "Why compare transfers with supplier returns?",
        "A supplier may offer credit for eligible stock before a return deadline, while another warehouse may have enough demand to sell it. Compare recoverable credit and avoided loss after freight, handling and deductions using the same baseline. Verify the actual supplier terms and deadline."
      ],
      [
        "Why use multiple decision dimensions?",
        "Money is important, alongside expiry reduction, service impact, time and confidence in the evidence. A weighted comparison lets a reviewer see how priorities affect the ranking. Hard eligibility rules remain mandatory regardless of the score."
      ],
      [
        "Can the system guarantee the best network-wide decision?",
        "The current demo compares alternatives under simplified assumptions and does not solve a global allocation problem. Several batches may compete for the same demand, vehicle space or budget. A production optimiser would need to allocate these jointly and validate constraints."
      ],
      [
        "What happens when stock runs out?",
        "A stockout occurs when saleable stock is unavailable to fulfil demand. For example, 200 packs at 100 packs per day last about two days. If replenishment takes five days, the warehouse may face a three-day gap. Check incoming supply and potential transfers before estimating the shortage."
      ]
    ]
  ],
  [
    "Demand forecasting",
    [
      [
        "How do you estimate demand at a warehouse?",
        "Start with historical fulfilled orders for the product and warehouse, then examine trends, seasonality, stockouts and known future orders. A simple baseline might estimate 20 packs per day from recent sales. Validate that estimate against later actual demand and show uncertainty. The demo uses fixed illustrative daily rates."
      ],
      [
        "What if historical sales were low because the warehouse was out of stock?",
        "Recorded sales can underestimate true demand during stockouts. Flag those periods and use available orders, backorders or comparable periods to estimate unmet demand where possible. If evidence is weak, show a wider range and request a review."
      ],
      [
        "How do you calculate whether a destination can absorb a transfer?",
        "Estimate demand before the last acceptable sale date, then subtract stock and inbound supply that will satisfy that demand. For example, demand of 700 packs with 200 already available leaves room for up to 500, subject to timing and capacity. Check the source’s own service needs too."
      ],
      [
        "What if the forecast is wrong?",
        "Compare a base case with lower and higher demand scenarios. If a transfer is beneficial only under optimistic demand, flag it for review or reduce the quantity. Monitor forecast error and update estimates as new orders arrive."
      ],
      [
        "How is demand different from sales?",
        "Sales record what customers received or purchased. Demand may be higher when stockouts prevented fulfilment, and cancelled orders can complicate the picture. Use orders and availability alongside sales where reliable."
      ],
      [
        "What is a time-series forecast?",
        "It estimates future values using observations ordered over time, such as weekly packs sold. A baseline can use a recent average, while a richer model can account for seasonality and trends. Test forecasts on later periods that were withheld from training."
      ],
      [
        "How would you measure forecast accuracy?",
        "Compare forecasts made at a given date with actual outcomes over the same horizon. Mean absolute error reports the average size of the error in packs. Review systematic over- or under-forecasting and the effect of stockouts as well."
      ]
    ]
  ],
  [
    "Transport and consolidation",
    [
      [
        "How do you choose a vehicle for medicines?",
        "Check each product’s approved storage and transport profile, route duration, packaging and available qualified capacity. Temperature-sensitive products may require validated controlled-temperature transport and monitoring. Use actual product specifications and qualified carriers for real decisions."
      ],
      [
        "Can several medicines travel together?",
        "Yes, when their conditions and handling requirements are compatible and the vehicle has sufficient qualified capacity. Separate compartments may be needed for different conditions or segregation requirements. Compare the incremental cost of adding cargo with separate trips, and preserve batch traceability."
      ],
      [
        "Why use a scheduled shipment?",
        "An existing trip may have spare qualified capacity, so the incremental cost can be lower than a dedicated trip. Confirm the departure time, arrival time, available space and handling cost. If the scheduled departure misses the sale window, another option may be preferable."
      ],
      [
        "What if a cold-chain vehicle is unavailable?",
        "Exclude the incompatible option. Check another qualified vehicle, a feasible supplier return or the no-action baseline. Never assume ordinary transport is acceptable just because it is cheaper."
      ],
      [
        "How do you decide which medicines can share a vehicle?",
        "Check each product’s approved temperature range, segregation, packaging and handling needs. Group compatible batches only when qualified compartments and capacity are available. Record batch identities throughout the movement."
      ],
      [
        "How would you compare one shared trip with separate trips?",
        "Calculate incremental freight and handling for the shared trip, including any compartment requirements, and compare it with the separate trips. Check whether each batch arrives in time and whether sharing displaces other cargo. The cheapest trip may be infeasible."
      ]
    ]
  ],
  [
    "AI and technology explained simply",
    [
      [
        "Where does AI fit into NextGen?",
        "Forecasting can use statistical or machine-learning methods to estimate demand. Optimisation compares feasible actions using explicit costs and constraints. An LLM can explain verified results and answer questions in natural language, while the current demo uses deterministic frontend calculations."
      ],
      [
        "Would an LLM calculate the best transfer?",
        "Use tested calculations and optimisation services for quantities, costs and eligibility. An LLM can interpret a question and request structured results from approved tools, then explain them. It should not invent figures or independently authorise stock movements."
      ],
      [
        "What data would an LLM assistant need?",
        "It would need authorised access to relevant batch, warehouse, forecast and decision results, with clear dates and assumptions. For example, it could explain why one route was rejected using the recorded constraint. Production access should be scoped to the user and sensitive data minimised."
      ],
      [
        "Can we run this demo without a backend?",
        "Yes. The published demo uses synthetic data and browser-side calculations, with local drafts. A simulated assistant could use the same data without a model key. A real hosted LLM integration would need secure server-side credentials and access controls."
      ],
      [
        "Why use an LLM instead of searching a spreadsheet?",
        "An LLM can interpret a question such as “Why is Bengaluru at risk?” and explain structured results in everyday language. A spreadsheet remains useful for inspecting records. The assistant should show the underlying evidence and ask for clarification when the question is ambiguous."
      ],
      [
        "What is retrieval-augmented generation?",
        "RAG retrieves relevant material, such as an approved supplier policy, and gives it to a model as context for its answer. It can help ground explanations in sources. Structured stock quantities should still come from validated inventory queries."
      ],
      [
        "What would happen if the LLM made up a savings figure?",
        "Require the assistant to use figures returned by approved calculation tools and show their assumptions. If a result is missing, it should say so. Test responses against known cases and allow managers to inspect the source calculations."
      ]
    ]
  ],
  [
    "Ethics, safety and trust",
    [
      [
        "Could a recommendation send expired medicines to a customer?",
        "Expired or otherwise ineligible stock must be excluded. Check quality status, labelled expiry and receiving shelf-life requirements at decision time and again before execution. The demo creates local drafts only."
      ],
      [
        "What if a manager asks you to change an expiry date to avoid a write-off?",
        "Preserve the original record and escalate the discrepancy through the authorised quality and compliance process. Corrections need verified source evidence and an audit trail. Never alter a date to make stock appear saleable."
      ],
      [
        "How would you protect distributor data?",
        "Use authenticated access, least privilege and tenant isolation. Encrypt sensitive data, record access and avoid sending unnecessary business data to a model provider. The public demo contains synthetic data."
      ],
      [
        "Could the system favour savings over patient safety?",
        "Quality and safety constraints must be enforced before options are ranked. If storage conditions or saleability cannot be verified, exclude the option or request review. Financial scores cannot override those constraints."
      ],
      [
        "Who is accountable for a transfer decision?",
        "An authorised manager should review the evidence and approve the action through the organisation’s workflow. Log the inputs, recommendation and approval. The demo does not execute real transfers."
      ],
      [
        "What if the supplier disputes a return credit?",
        "Check the contract version, eligibility, deadlines and evidence of condition. Treat estimated credit as conditional until confirmed. Record the dispute and revise the projected benefit if the credit changes."
      ]
    ]
  ],
  [
    "From prototype to a real pilot",
    [
      [
        "How would NextGen integrate with an existing ERP?",
        "Import product, batch, warehouse, stock, order and supplier-term records through approved interfaces. Reconcile snapshots and transactions, validate units and retain source timestamps. Start with read-only recommendations and let authorised staff review any proposed action."
      ],
      [
        "How would you prevent unsafe or duplicate transfers?",
        "Validate quality status, expiry, receiving shelf life, capacity and storage conditions before approval. Recheck current stock and reservations when executing, and use transactional updates and idempotency keys. The demo saves proposals locally and never moves real stock."
      ],
      [
        "What are the main limitations of this prototype?",
        "The data and transport terms are synthetic, forecasts use fixed rates and alternatives are evaluated independently. There is no live ERP integration, global allocation, authentication or real LLM. These limitations make it a conversation and validation tool rather than a production decision system."
      ],
      [
        "What would you build first for a real pilot?",
        "Agree on valuation, saleability rules and data ownership with one distributor. Build a read-only batch-risk workflow with reconciled inputs and explainable transfer and return comparisons. Validate it with historical cases and measure outcomes with managers before expanding scope."
      ],
      [
        "How would you prove the pilot saved money?",
        "Agree on a baseline and valuation method before the pilot. Track actual write-offs, recovered value and incremental costs, plus service levels. Compare with a suitable historical or matched baseline and document other factors affecting results."
      ]
    ]
  ]
];
