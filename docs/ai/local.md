# Local models

![A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/deck-tools.jpg)

How to run AI models on your own computer, with a short FAQ. This page is part of the unofficial Fellowship of the Slop Toolkit. It does not represent FOTS. Strictly SFW. It does not cover adult roleplay or fine-tuning.

Checked 29 December 2026. Numbers are cited, labeled as a rough estimate, or marked unverified. Licences change: read the model page before you download.

Related: [guide 14](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#14-run-models-on-your-own-computer), [related sources](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#13-related-sources), [tools](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/tools.md).

## What local means

The model file sits on your computer, and the program runs it there. You do not pay per generation. You do need disk space, memory and time. A small computer can run small models. Large video models often want a strong graphics card.

## Pick a runner

| Runner | Good for | Notes |
|---|---|---|
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | Local images and video, as a graph of nodes | GPL-3.0. Heavier to learn. [SwarmUI](https://github.com/mcmonkeyprojects/SwarmUI) is a simpler web UI that can use ComfyUI underneath. MIT |
| [KoboldCpp](https://github.com/LostRuins/koboldcpp) | Text chat and stories, plus some image, speech and music models. One download, no Python install for the ready-made builds | Windows builds include a smaller nocuda file with CPU and Vulkan, useful for AMD or Intel graphics or no graphics card. AGPL-3.0 |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | The engine under several apps. Command line, CPU, Vulkan, CUDA, ROCm/HIP, Metal | MIT. Use it if you want control, or if another app is built on it |
| [LM Studio](https://lmstudio.ai) | A desktop window for finding, downloading and chatting with local models | Free for home and work since 8 July 2025, according to [LM Studio's own blog](https://lmstudio.ai/blog/free-for-work). Not open source |
| [LTX Desktop](https://github.com/Lightricks/LTX-Desktop) | Local LTX video in a desktop app, still beta | Official recommended spec is an NVIDIA GPU with 24 GB or more VRAM. Smaller cards can run some jobs in parts, but the project does not recommend low-spec machines. App is Apache-2.0. Model weights can have extra terms |
| [Ollama](https://github.com/ollama/ollama) | Simple install and a command such as pulling and running a model | MIT. GPU support depends on the card. See AMD notes below |

Community practice, reworded, with no public source in the draft, so **unverified**: people who want local video often start in ComfyUI, and some use SwarmUI on top of ComfyUI for a simpler screen. Some also use LTX Desktop for local video. That is experience, not a benchmark.

## GGUF and quantization, in plain words

GGUF is the file format llama.cpp and KoboldCpp use for language models.

Quantization stores the weights with fewer bits. The file gets smaller and often runs faster, and some quality is lost. [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md) measures that loss with perplexity or a similar score.

Names you will see:

- Q4_K_M: about 4 to 5 bits per weight. A common balance of size and quality.
- Q5_K_M: a bit larger, usually closer to the original.
- Q8_0: larger again, closer still.
- F16: 16-bit, much larger.

From llama.cpp's own table for Llama 3.1 8B, checked 29 December 2026:

| Quant | Size |
|---|---|
| Q4_K_M | 4.58 GiB |
| Q5_K_M | 5.33 GiB |
| Q8_0 | 7.95 GiB |
| F16 | 14.96 GiB |

The same README says an 8B model is about 4.9 GB at Q4_K_M, a 70B model about 43.1 GB, and a 405B model about 249.1 GB. Those are file sizes, not the full memory use while running.

A rough rule, labeled as an estimate: plan for the file size, plus memory for the conversation context, plus some working space, plus room for the operating system. The context memory grows as you raise the context length.

## How much memory

There is no single "7B needs X GB" number that fits every model. Memory is roughly:

1. The model file.
2. The context cache, which grows with context length.
3. Working buffers.

If the model does not fit in graphics memory, part of it can stay in system RAM. That works, and it is slower.

Cited file sizes for Q4_K_M, from [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md):

| Model size | Q4_K_M file |
|---|---|
| 8B | about 4.9 GB |
| 70B | about 43.1 GB |
| 405B | about 249.1 GB |

Rough estimate, not a measured requirement: an 8B Q4 model is realistic on a PC with 16 GB of RAM if little else is open, and more comfortable with 32 GB. A 70B Q4 model needs well over 43 GB of memory in total, so it is not a fit for a typical 32 GB PC unless you accept heavy slowdown from disk, which we do not recommend as a first setup.

Video is different. [Wan 2.2's README](https://github.com/Wan-Video/Wan2.2) says the 5B model can run on a consumer card such as an RTX 4090, and that the larger A14B command can need at least 80 GB of VRAM. Quantized community builds can be smaller, but those sizes are not in the official README, so we do not quote them as fact.

[LTX Desktop](https://github.com/Lightricks/LTX-Desktop) recommends 24 GB or more of NVIDIA VRAM, and says a 16 GB card runs some longer clips in parts.

## CPU only, and AMD graphics

CPU only works for smaller language models. It is slower than a graphics card. [KoboldCpp](https://github.com/LostRuins/koboldcpp) says every build can also run on the CPU alone.

For AMD and Intel graphics, Vulkan is the usual route when CUDA is not available. KoboldCpp's nocuda build includes Vulkan. [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md) has a Vulkan backend. [Ollama](https://docs.ollama.com/gpu) supports some AMD cards through ROCm, and says extra AMD support comes from Vulkan.

Ollama's AMD list is not every Radeon. On Linux it asks for the ROCm v7 driver, and the listed cards include RX 6000, RX 7000 and RX 9000 models, plus some Ryzen AI chips. Older cards may only work through Vulkan, or only on the CPU. Check the current list before buying.

An integrated GPU, such as AMD Radeon graphics inside a Ryzen processor, shares system RAM. It has no separate large VRAM pool. A model that fits in RAM can still run, often slowly. Treat speed claims for a specific chip as unverified unless you measure them yourself.

ROCm can be faster on supported AMD cards, and it is pickier about which cards and drivers it supports. Vulkan is the simpler first try on many AMD systems.

## Cheap hardware advice

Reworded community advice, with no public source in the draft, so **unverified**. Not a price quote:

- Buy memory and a graphics card for the model you actually want to run, not for the largest model you have heard of.
- A used card with more VRAM is often more useful for local image and video than a newer card with less VRAM. This is a rough rule, not a tested ranking.
- RAM prices move. Do not treat any "cheap RAM" tip as current without checking a shop that day.
- If you only have a small GPU, a small local model can still be useful for private drafts, while a hosted model may be better for harder jobs. That is one person's experience, not a rule.
- Apple Silicon uses unified memory, so the same memory is shared by CPU and GPU. It can be a good local option, and it is not automatically cheap.

## First setup, step by step

This path uses KoboldCpp on Windows, because it is one file. Other runners are fine.

1. Download KoboldCpp only from the official releases: https://github.com/LostRuins/koboldcpp/releases
2. If you have an NVIDIA card, the main Windows build can use CUDA. If you have AMD or Intel graphics, or no graphics card, use the nocuda build, which includes CPU and Vulkan.
3. Download a GGUF model from the model's official page or a known quantizer linked from the project. Check the license on that model page.
4. Start KoboldCpp, choose the model file, and pick Vulkan if you want to try the graphics card. Leave GPU layers on automatic at first.
5. Open the local web page the program shows, usually on your own computer, and send a short prompt.
6. If it runs out of memory, lower the context size, or use a smaller quant, or use a smaller model.
7. Keep the program updated from the same official release page.

For images or video, install ComfyUI from https://github.com/Comfy-Org/ComfyUI and follow its install docs for your GPU. Start with a small image model and a small resolution before trying video.

## Troubleshooting

- Out of memory: lower context, use a smaller quant, close other programs, or move fewer layers to the GPU.
- Very slow: the model may be running on the CPU, or spilling from VRAM into RAM. Check the startup log for which device was used.
- AMD card not used: try the Vulkan build, and update the graphics driver. ROCm only supports some cards.
- Download looks unofficial: stop. Use the project release page.
- Video fails after a few seconds: lower resolution and clip length, and use a smaller video model.

## Safety

- Download programs from the official GitHub release or the official site.
- Read the model license. Apache 2.0 and MIT are common, but not universal. Qwen-Image is Apache 2.0. Qwen-Image-2.1 is under the Qwen Research License, not Apache 2.0. MiniMax H3's community license excludes the European Union, the United Kingdom, South Korea and the United States. ACE Music v1 Flash code is Apache 2.0, and its weights have a separate community license.
- Do not use cracked software, "unlocked" installers, or random file-sharing links.
- A local model can still produce harmful or copyrighted output. You are responsible for what you publish.
- Keep SFW use in mind for a public Toolkit page.

Licence pages, checked 29 December 2026: [Qwen-Image](https://github.com/QwenLM/Qwen-Image), [Qwen-Image-2.1](https://huggingface.co/Qwen/Qwen-Image-2.1), [MiniMax H3 Community License](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE), [ACE Music v1 Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash).

MiniMax H3's excluded territories include the EU. Readers in the EU should not assume the downloadable weights are licensed for local use. A hosted service can have different terms. Check the license before recommending local H3.

## FAQ

**Can I run a model with no graphics card?**
Yes, for smaller language models, on the CPU. Expect it to be slower. Large video models are a poor fit for CPU-only use. We do not give a speed number here, because we did not measure one.

**Is Q4 always the right choice?**
No. Q4_K_M is a common starting point because the file is much smaller than 16-bit. If you have memory to spare and want more quality, try Q5 or Q8 of the same model.

**Does a 6 GB graphics card run local models?**
It can run small models. A community report in the draft says Ollama with a Qwen model ran on a GTX 1060 with 6 GB, and that hosted models were still preferred for harder work. That report has no public source link, so it stays **unverified**. It is experience, not a benchmark.

**Can I make video locally on 12 GB?**
Sometimes, with a smaller video model, lower resolution and short clips. Official Wan 2.2 notes point the 5B model at consumer cards such as a 4090, and LTX Desktop recommends 24 GB. Do not promise 12 GB will be comfortable.

**Is local always free?**
The software can be free. Electricity, disk space and hardware are not free. Model licenses can limit commercial use.

## Sources

Checked 29 December 2026.

1. KoboldCpp README, downloads, nocuda Vulkan build, AGPL-3.0: https://github.com/LostRuins/koboldcpp
2. llama.cpp MIT license: https://github.com/ggml-org/llama.cpp
3. llama.cpp quantize README, sizes for Llama 3.1: https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md
4. llama.cpp build docs, Vulkan backend: https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md
5. Ollama MIT license: https://github.com/ollama/ollama
6. Ollama GPU support, AMD ROCm and Vulkan: https://docs.ollama.com/gpu
7. LM Studio free for home and work: https://lmstudio.ai/blog/free-for-work
8. ComfyUI, GPL-3.0: https://github.com/Comfy-Org/ComfyUI
9. SwarmUI, MIT: https://github.com/mcmonkeyprojects/SwarmUI
10. Wan 2.2 README, 5B on consumer cards, A14B VRAM note, Apache 2.0: https://github.com/Wan-Video/Wan2.2
11. LTX Desktop README, recommended hardware: https://github.com/Lightricks/LTX-Desktop
12. Qwen-Image Apache 2.0: https://github.com/QwenLM/Qwen-Image
13. Qwen-Image-2.1 research license: https://huggingface.co/Qwen/Qwen-Image-2.1
14. MiniMax H3 Community License excluded territories: https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE
15. ACE Music v1 Flash README, hardware note and licenses: https://github.com/ACE-Music/ACE-Music-V1-Flash

Labeled estimates: the RAM comfort notes for 16 GB and 32 GB, and the advice that spilling a large model to disk is a poor first setup. These are not measured benchmarks.
