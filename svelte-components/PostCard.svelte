<script lang="ts">
	import { CheckCircle2, MessageSquare, UserPlus, Forward, Play } from 'lucide-svelte';

	let { 
		userId = "User // @0x8f...21",
		time = "4h",
		content = "Dar vibes. #MarketLife",
		likes = "1.2k",
		comments = "432",
		hasMedia = true,
		isVideo = false,
		mediaUrl = "/placeholder-image.jpg"
	} = $props();
</script>

<article class="flex flex-col bg-[#050505] border border-[#1a1a1a] rounded-lg overflow-hidden border-l-4 border-l-[#39FF14] transition-all hover:border-[#39FF14]/50 mb-6">
	<!-- Header -->
	<div class="flex items-center justify-between p-4 pb-2">
		<span class="text-[#A0A0A0] text-sm font-mono tracking-wide">{userId}</span>
		<span class="text-[#A0A0A0] text-sm">{time}</span>
	</div>

	<!-- Media (if present) -->
	{#if hasMedia}
		<div class="relative w-full h-64 bg-[#111111] overflow-hidden mt-2 border-y border-[#1a1a1a]">
			<!-- Placeholder for image/video. In real app, use <img> or <video> -->
			<div class="absolute inset-0 bg-gradient-to-b from-transparent to-black/60 flex items-center justify-center">
				{#if isVideo}
					<button class="bg-black/50 hover:bg-[#39FF14]/20 p-4 rounded-full backdrop-blur-sm transition-all border border-white/20 hover:border-[#39FF14]">
						<Play class="text-white fill-white" size={32} />
					</button>
				{:else}
					<div class="w-full h-full bg-[#111] animate-pulse"></div>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Content -->
	<div class="p-4 pt-3">
		<p class="text-white text-lg">{content}</p>
	</div>

	<!-- Interaction Bar -->
	<div class="flex items-center gap-2 p-3 pt-0 mt-2 flex-wrap">
		<button class="flex items-center gap-2 px-3 py-1.5 rounded-md text-[#39FF14] bg-[#39FF14]/10 hover:bg-[#39FF14]/20 transition-colors border border-[#39FF14]/30">
			<CheckCircle2 size={18} />
			<span class="font-medium text-sm">Agree [{likes}]</span>
		</button>
		
		<button class="flex items-center gap-2 px-3 py-1.5 rounded-md text-[#A0A0A0] hover:text-white hover:bg-white/10 transition-colors border border-transparent">
			<MessageSquare size={18} />
			<span class="font-medium text-sm">Whisper [{comments}]</span>
		</button>
		
		<button class="flex items-center gap-2 px-4 py-1.5 rounded-md text-black bg-[#39FF14] hover:bg-[#2CE00F] hover:shadow-[0_0_10px_rgba(57,255,20,0.4)] transition-all font-bold text-sm ml-auto">
			Follow
		</button>
		
		<button class="flex items-center gap-2 px-3 py-1.5 rounded-md text-[#A0A0A0] hover:text-white hover:bg-white/10 transition-colors">
			<Forward size={18} />
			<span class="font-medium text-sm">Share</span>
		</button>
	</div>
</article>
