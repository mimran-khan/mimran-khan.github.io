---
number: 1
title: "Why does Qwen4 look up three tokens at a time?"
area: Generative AI
topic: N-gram embeddings
intro: "Read “hot tea”. Now read “brew hot tea”. That extra word tells you what somebody is doing. How does a language model like Qwen4 use both clues?"
summary: "Change a word and follow the lookup into a tiny version of Qwen4’s n-gram embedding table."
challenge: "Can you find all six rows?"
instructions: "Each highlighted row stores a pair of numbers for one group of words. Ignore the numbers for now. Swap “ship” and then “red”. Can you light up every row without touching “We”?"
secondTitle: "Can you change a row and keep the result?"
secondIntro: "Close the gate, then swap “ship”. Watch the numbers in the table and the dots below. Open the gate and swap the word back. What did the gate control?"
takeaway: "If I change “We” to “They”, our two lookups stay the same. Would I expect Qwen4 to ignore who’s doing the shipping? No. Other parts of the model can still use that first word."
demo: ngrams
teaser: "Change one word and watch which patterns your language model looks up."
status: published
date: "2027-01-01T11:00:00+05:30"
sources:
  - title: Qwen4-35B-A3B model card
    url: https://huggingface.co/Qwen/Qwen4-35B-A3B
    note: "Qwen documents the extra embedding parameters and the two- and three-token groups used at layer two."
  - title: Inside Qwen4
    url: https://huggingface.co/blog/qwen4
    note: "Hugging Face’s December 2026 release walkthrough describes the 16 lookups, gating and convolution. The numbers and row IDs in these experiments are invented."
---

## Why keep two endings?

“Red boxes” tells me what colour the boxes are. “Ship red boxes” tells me what to do with them. When I switch from shipping to packing, I’d like to keep the clue about colour.

The two-word ending in our example is a **bigram**. The three-word ending is a **trigram**. Together they’re examples of **n-grams**, groups of consecutive tokens. The list of numbers stored for a pattern is called an **embedding**. A model learns those numbers during training. There’s no single number that means “red”.

## How much of the table gets used?

Qwen4-35B-A3B has about **20 billion numbers** in this extra table. At one token position it reads just **16 rows**. Eight lookups use the last two tokens and eight use the last three. The model needs room to store the whole table, even though it reads only a few rows at a time.

What happens to those numbers? Imagine the model already has a starting value of 0.20. The two rows offer an extra 0.50 between them. A **gate** decides how much to add. Halfway open, it lets 0.25 through. That takes us to 0.45.

Try that with the two numbers below. I’ve given you one gate for both. The real model learns how much to let through and also mixes information from nearby positions.
