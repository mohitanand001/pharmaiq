// Suggested interview answers and hypothetical examples for NextGen.
const interviewSections = [
  [
    "Your work in simple words",
    [
      [
        "What problem does NextGen solve?",
        "Pharmaceutical distributors can have excess stock approaching expiry in one warehouse while another warehouse has demand. NextGen compares feasible ways to reduce the expected loss, including transfers and supplier returns. It helps a manager see the evidence and trade-offs before making a decision.",
        "A Bengaluru warehouse has 800 packs of one batch. It expects to sell 300 in time. The other 500 could go to waste. Mysuru could absorb 500, so the team can compare a transfer with a return."
      ],
      [
        "Who is a distributor and how is it different from a manufacturer?",
        "A manufacturer produces medicines and releases them into the supply chain. A distributor purchases or receives medicines, stores them and supplies pharmacies, hospitals or other authorised customers. For example, a manufacturer might make an antibiotic while Shree Pharma distributes its packs across Bengaluru and Mysuru.",
        "A manufacturer makes 10,000 packs of an antibiotic. A distributor buys 2,000 and supplies 40 pharmacies with 50 packs each."
      ],
      [
        "What does a write-off mean here?",
        "A write-off is the accounting recognition that inventory has lost its recoverable value. If expired packs have a carrying value of ₹25 each and 500 packs cannot be recovered, the illustrative exposure is ₹12,500. Actual accounting treatment depends on the company’s valuation and recovery policies.",
        "At ₹25 per pack, 500 packs with no recoverable value represent ₹12,500. A write-off records that loss in the accounts."
      ]
    ]
  ],
  [
    "Expiry and inventory decisions",
    [
      [
        "What is a batch and why does it matter?",
        "A batch identifies a group produced under defined conditions and is tracked by a batch or lot number. Packs from a given batch normally share the labelled expiry date for that product. Different batches of the same medicine may expire on different dates, so decisions must retain batch identity.",
        "Batch A of a medicine expires in August and batch B in November. Both have 400 packs, but batch A needs earlier attention."
      ],
      [
        "Can two packs from the same batch have different expiry dates?",
        "Normally the labelled expiry is common to a batch of a given product. An apparent mismatch should be checked against labels and source records before any action. Separate packaging or product records can require more precise identification, and a batch number alone may not be globally unique.",
        "If two records for the same product and batch show 31 August and 30 September, check the physical labels and source records before releasing stock."
      ],
      [
        "What is FEFO and how does it help?",
        "First Expiry, First Out means selecting eligible stock with the earliest expiry first. If two saleable batches are available, the earlier-expiring one is generally picked first. Customer shelf-life requirements, quarantine and other restrictions still apply.",
        "If batch A expires in August and batch B in November, pick eligible packs from A first when the customer’s shelf-life rules allow it."
      ],
      [
        "How do you decide which stock is at risk?",
        "Estimate how much eligible stock will remain after expected demand before the medicine expires, allowing time for customers to use it. Account for earlier-priority stock, reservations and relevant incoming supply in a production model. The demo uses simplified independent batch estimates, so competing batches can change the result.",
        "With 800 usable packs and expected sales of 300 in time, 500 may remain. This assumes no earlier-priority stock or other demand commitments."
      ],
      [
        "What happens to expired or damaged stock?",
        "Exclude expired, damaged and quarantined stock from sale and transfer recommendations. Route it through the organisation’s authorised review and disposal or return process. A financial benefit cannot override a quality restriction.",
        "If 40 of 200 packs are quarantined, those 40 are excluded from saleable stock until authorised quality review resolves their status."
      ],
      [
        "How is the net benefit calculated?",
        "Compare the expected loss without action with the loss after the proposed action, then subtract incremental costs. If an action avoids ₹12,500 of projected loss and costs ₹600, its projected net benefit is ₹11,900. The estimate depends on whether stock can be sold, demand and cost assumptions.",
        "Avoiding ₹12,500 of projected loss at a cost of ₹600 gives ₹11,900. If only ₹5,000 is recoverable, the same cost leaves ₹4,400."
      ],
      [
        "Why compare transfers with supplier returns?",
        "A supplier may offer credit for eligible stock before a return deadline, while another warehouse may have enough demand to sell it. Compare recoverable credit and avoided loss after freight, handling and deductions using the same baseline. Verify the actual supplier terms and deadline.",
        "A supplier offers ₹10,000 credit with ₹400 return costs, leaving ₹9,600. A feasible transfer with ₹11,900 net benefit ranks higher on money alone."
      ],
      [
        "Why use multiple decision dimensions?",
        "Money is important, alongside expiry reduction, service impact, time and confidence in the evidence. A weighted comparison lets a reviewer see how priorities affect the ranking. Hard eligibility rules remain mandatory regardless of the score.",
        "Option A has ₹11,900 projected benefit but takes four days. Option B has ₹10,000 and takes one day. If the customers need the medicine within two days, A may be infeasible."
      ],
      [
        "Can the system guarantee the best network-wide decision?",
        "The current demo compares alternatives under simplified assumptions and does not solve a global allocation problem. Several batches may compete for the same demand, vehicle space or budget. A production optimiser would need to allocate these jointly and validate constraints.",
        "Two batches each target 500 packs of demand at a destination that needs only 600. Together they can use at most 600 packs of that demand."
      ],
      [
        "What happens when stock runs out?",
        "A stockout occurs when saleable stock is unavailable to fulfil demand. For example, 200 packs at 100 packs per day last about two days. If replenishment takes five days, the warehouse may face a three-day gap. Check incoming supply and potential transfers before estimating the shortage.",
        "At 100 packs per day, 200 packs last two days. A delivery arriving on day five leaves roughly 300 packs of unmet demand if no other supply arrives."
      ]
    ]
  ],
  [
    "Demand forecasting",
    [
      [
        "How do you estimate demand at a warehouse?",
        "Start with historical fulfilled orders for the product and warehouse, then examine trends, seasonality, stockouts and known future orders. A simple baseline might estimate 20 packs per day from recent sales. Validate that estimate against later actual demand and show uncertainty. The demo uses fixed illustrative daily rates.",
        "If a warehouse sells 600 packs over 30 days, the simple average is 20 packs per day. Over 15 days that suggests 300 packs before adjustments."
      ],
      [
        "What if historical sales were low because the warehouse was out of stock?",
        "Recorded sales can underestimate true demand during stockouts. Flag those periods and use available orders, backorders or comparable periods to estimate unmet demand where possible. If evidence is weak, show a wider range and request a review.",
        "If 100 packs were requested each day but stock was available for only six of ten days, sales might show 600 packs while demand was 1,000. The missing 400 requires evidence."
      ],
      [
        "How do you calculate whether a destination can absorb a transfer?",
        "Estimate how many packs customers can use in time, then subtract stock and incoming deliveries that will cover that demand. For example, demand of 700 packs with 200 already available leaves room for up to 500, subject to timing and capacity. Check the source’s own service needs too.",
        "If expected demand is 700 packs and 200 eligible packs already cover it, up to 500 additional packs might be absorbed. Check arrival timing and incoming orders."
      ],
      [
        "What if the forecast is wrong?",
        "Compare a base case with lower and higher demand scenarios. If a transfer is beneficial only under optimistic demand, flag it for review or reduce the quantity. Monitor forecast error and update estimates as new orders arrive.",
        "With a base forecast of 700 and 200 packs already available, capacity to absorb is 500. If demand falls 20% to 560, it drops to 360."
      ],
      [
        "How is demand different from sales?",
        "Sales record what customers received or purchased. Demand may be higher when stockouts prevented fulfilment, and cancelled orders can complicate the picture. Use orders and availability alongside sales where reliable.",
        "If customers order 120 packs but only 80 are available, recorded sales may be 80 while unmet demand is 40, assuming the orders are valid."
      ],
      [
        "What is a time-series forecast?",
        "It estimates future values using observations ordered over time, such as weekly packs sold. A baseline can use a recent average, while a richer model can account for seasonality and trends. Test forecasts on later periods that were withheld from training.",
        "Weekly sales of 90, 100 and 110 packs give a simple average of 100. A forecast might start there and adjust if the upward trend persists."
      ],
      [
        "How would you measure forecast accuracy?",
        "Compare forecasts made at a given date with actual outcomes over the same horizon. Mean absolute error reports the average size of the error in packs. Review systematic over- or under-forecasting and the effect of stockouts as well.",
        "Forecasts of 100 and 120 against actual sales of 90 and 140 have absolute errors of 10 and 20 packs. Their mean absolute error is 15 packs."
      ]
    ]
  ],
  [
    "Transport and consolidation",
    [
      [
        "How do you choose a vehicle for medicines?",
        "Check each product’s approved storage and transport profile, route duration, packaging and available qualified capacity. Temperature-sensitive products may require validated controlled-temperature transport and monitoring. Use actual product specifications and qualified carriers for real decisions.",
        "A product labelled for 2–8°C transport needs a qualified solution that maintains that range. A standard vehicle costing ₹600 cannot be assumed suitable."
      ],
      [
        "Can several medicines travel together?",
        "Yes, when their conditions and handling requirements are compatible and the vehicle has sufficient qualified capacity. Separate compartments may be needed for different conditions or segregation requirements. Compare the incremental cost of adding cargo with separate trips, and preserve batch traceability.",
        "Three compatible batches of 10, 15 and 20 cartons need 45 cartons of qualified space. They could share a compartment with capacity for 50 if other requirements are met."
      ],
      [
        "Why use a scheduled shipment?",
        "An existing trip may have spare qualified capacity, so the incremental cost can be lower than a dedicated trip. Confirm the departure time, arrival time, available space and handling cost. If the scheduled departure misses the time available to deliver and sell the medicine, another option may be preferable.",
        "An existing trip may cost an extra ₹600 to carry a batch, while a dedicated trip costs ₹2,000. The incremental difference is ₹1,400 if both options are feasible."
      ],
      [
        "What if a cold-chain vehicle is unavailable?",
        "Exclude the incompatible option. Check another qualified vehicle, a feasible supplier return or the no-action baseline. Never assume ordinary transport is acceptable just because it is cheaper.",
        "If a batch requires 2–8°C and no qualified vehicle is available, exclude the ordinary ₹600 trip. Review a qualified alternative or eligible return."
      ],
      [
        "How would you compare one shared trip with separate trips?",
        "Calculate incremental freight and handling for the shared trip, including any compartment requirements, and compare it with the separate trips. Check whether each batch arrives in time and whether sharing displaces other cargo. The cheapest trip may be infeasible.",
        "Three separate trips costing ₹800 each total ₹2,400. A qualified shared trip costing ₹1,400 saves a projected ₹1,000 if timing and capacity are suitable."
      ]
    ]
  ],
  [
    "AI and technology explained simply",
    [
      [
        "Where does AI fit into NextGen?",
        "Forecasting can use statistical or machine-learning methods to estimate demand. Optimisation compares feasible actions using explicit costs and constraints. An LLM can explain verified results and answer questions in natural language, while the current demo uses deterministic frontend calculations.",
        "A forecast estimates 700 packs of demand. The calculation checks available stock and costs. An LLM could explain why a 500-pack transfer is being considered."
      ],
      [
        "Would an LLM calculate the best transfer?",
        "Use tested calculations and optimisation services for quantities, costs and eligibility. An LLM can interpret a question and request structured results from approved tools, then explain them. It should not invent figures or independently authorise stock movements.",
        "For 500 packs at ₹25, the calculation returns ₹12,500 exposure and subtracts ₹600 cost. The assistant should report the verified ₹11,900 result with assumptions."
      ],
      [
        "What data would an LLM assistant need?",
        "It would need authorised access to relevant batch, warehouse, forecast and decision results, with clear dates and assumptions. For example, it could explain why one route was rejected using the recorded constraint. Production access should be scoped to the user and sensitive data minimised.",
        "To explain batch B-042, the assistant might need its warehouse, 800 packs, expiry date and estimated value at risk. It should retrieve only records the user may access."
      ],
      [
        "Can we run this demo without a backend?",
        "Yes. The published demo uses synthetic data and browser-side calculations, with local drafts. A simulated assistant could use the same data without a model key. A real hosted LLM integration would need secure server-side credentials and access controls.",
        "A browser can calculate 500 × ₹25 − ₹600 = ₹11,900 from synthetic data. A hosted model would require secure credentials and access controls."
      ],
      [
        "What is retrieval-augmented generation?",
        "RAG retrieves relevant material, such as an approved supplier policy, and gives it to a model as context for its answer. It can help ground explanations in sources. Structured stock quantities should still come from validated inventory queries.",
        "If a supplier policy says returns must be requested 30 days before expiry, retrieval can supply that clause. A validated calculation checks the actual dates."
      ],
      [
        "What would happen if the LLM made up a savings figure?",
        "Require the assistant to use figures returned by approved calculation tools and show their assumptions. If a result is missing, it should say so. Test responses against known cases and allow managers to inspect the source calculations.",
        "If the tool returns ₹11,900 and the model says ₹19,100, the answer is wrong. Check responses against the tool result and show the calculation."
      ]
    ]
  ],
  [
    "Ethics, safety and trust",
    [
      [
        "Could a recommendation send expired medicines to a customer?",
        "Expired or otherwise ineligible stock must be excluded. Check quality status, labelled expiry and receiving shelf-life requirements at decision time and again before execution. The demo creates local drafts only.",
        "A batch expired yesterday even if its carrying value is ₹50,000. Exclude it from sale and transfer recommendations and follow the authorised quality process."
      ],
      [
        "What if a manager asks you to change an expiry date to avoid a write-off?",
        "Preserve the original record and escalate the discrepancy through the authorised quality and compliance process. Corrections need verified source evidence and an audit trail. Never alter a date to make stock appear saleable.",
        "If a label says 31 August and someone requests 31 December, preserve the original record. Verify any correction against authorised evidence."
      ],
      [
        "How would you protect distributor data?",
        "Use authenticated access, least privilege and tenant isolation. Encrypt sensitive data, record access and avoid sending unnecessary business data to a model provider. The public demo contains synthetic data.",
        "A distributor with 5 warehouses should only see its own records. Enforce that scope for every query and log access to sensitive records."
      ],
      [
        "Could the system favour savings over patient safety?",
        "Quality and safety constraints must be enforced before options are ranked. If the team cannot verify storage conditions or whether the stock can be sold, exclude the option or request review. Financial scores cannot override those constraints.",
        "A ₹12,000 projected benefit cannot make a batch with an unverified temperature excursion eligible. Request quality review before considering it."
      ],
      [
        "Who is accountable for a transfer decision?",
        "An authorised manager should review the evidence and approve the action through the organisation’s workflow. Log the inputs, recommendation and approval. The demo does not execute real transfers.",
        "If a proposal moves 500 packs, an authorised manager reviews the batch, route and assumptions. Record who approved it and when."
      ],
      [
        "What if the supplier disputes a return credit?",
        "Check the contract version, eligibility, deadlines and evidence of condition. Treat estimated credit as conditional until confirmed. Record the dispute and revise the projected benefit if the credit changes.",
        "If expected credit falls from ₹10,000 to ₹7,000, the projected return benefit falls by ₹3,000 before any other changes. Verify the contract and update the comparison."
      ]
    ]
  ],
  [
    "From prototype to a real pilot",
    [
      [
        "How would NextGen integrate with an existing ERP?",
        "Import product, batch, warehouse, stock, order and supplier-term records through approved interfaces. Reconcile snapshots and transactions, validate units and retain source timestamps. Start with read-only recommendations and let authorised staff review any proposed action.",
        "An ERP export might contain batch B-042, warehouse Bengaluru, 800 packs and an expiry date. Validate units and reconcile it with stock movements before analysis."
      ],
      [
        "How would you prevent unsafe or duplicate transfers?",
        "Validate quality status, expiry, receiving shelf life, capacity and storage conditions before approval. Recheck current stock and reservations when executing, and use transactional updates and idempotency keys. The demo saves proposals locally and never moves real stock.",
        "If two requests each try to move the same 500 packs, transactional stock checks and a unique request key should prevent a duplicate movement."
      ],
      [
        "What are the main limitations of this prototype?",
        "The data and transport terms are synthetic, forecasts use fixed rates and alternatives are evaluated independently. There is no live ERP integration, global allocation, authentication or real LLM. These limitations make it a conversation and validation tool rather than a production decision system.",
        "A synthetic example might show ₹11,900 projected benefit. It does not prove that any distributor actually saved that amount."
      ],
      [
        "What would you build first for a real pilot?",
        "Agree on how to value stock, when it can be sold and who owns the data with one distributor. Build a read-only batch-risk workflow with reconciled inputs and explainable transfer and return comparisons. Validate it with historical cases and measure outcomes with managers before expanding scope.",
        "Start with one distributor and two warehouses. Review perhaps 50 historical batches with managers to check data quality and whether recommendations make sense."
      ],
      [
        "How would you prove the pilot saved money?",
        "Agree on a baseline and valuation method before the pilot. Track actual write-offs, recovered value and incremental costs, plus service levels. Compare with a suitable historical or matched baseline and document other factors affecting results.",
        "If comparable baseline write-offs were ₹50,000 and pilot write-offs were ₹35,000, the difference is ₹15,000. Subtract incremental costs and examine other changes before attributing savings to the pilot."
      ]
    ]
  ]
];
const interviewPitch = [
  "Imagine a pharmaceutical distributor with 800 packs of a medicine in Bengaluru. Only 300 are likely to sell in time. The remaining 500 could go to waste. Meanwhile, a warehouse in Mysuru may need that same medicine. Without a clear view of both locations, the distributor could face wasted stock in one place and a shortage in another.",
  "NextGen helps managers understand how much medicine each warehouse holds, when each batch expires, and how much customers are likely to buy. It also checks whether the supplier will accept unsold stock back. Based on this information, NextGen compares three options — move the medicine to another warehouse that needs it, return it to the supplier, or leave it where it is. Before recommending a move, it checks whether the medicine can be transported safely and reach the other warehouse in time.",
  "For example, if moving 500 packs could avoid ₹12,500 of loss and adds ₹600 in transport and handling costs, the projected net benefit is ₹11,900. That estimate depends on the destination selling the packs in time and the shipment meeting quality requirements. A manager can inspect the assumptions before deciding.",
  "The goal is to make inventory analysis accessible through everyday questions such as ‘Which batches are at risk?’ or ‘Why is this transfer recommended?’ The current demo uses synthetic data and frontend calculations. A future LLM could explain verified results conversationally, with authorised tools and human review."
];
