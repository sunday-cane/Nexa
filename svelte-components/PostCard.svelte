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

	<!-- Instagram-style Interaction Bar with Nexa Theme -->
	<div class="flex items-center justify-between p-3 pt-0 mt-2 border-t border-white/5">
		<div class="flex items-center gap-4">
			<!-- Like / Heart -->
			<button class="flex flex-col items-center justify-center gap-1 text-[#A0A0A0] hover:text-[#ff3b5c] transition-colors group">
				<div class="p-1.5 rounded-full group-active:bg-[#ff3b5c]/10 group-active:scale-90 transition-all">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
					</svg>
				</div>
				<span class="font-bold text-[11px] leading-none text-[#A0A0A0] group-hover:text-[#ff3b5c]">{likes}</span>
			</button>
			
			<!-- Comment -->
			<button class="flex flex-col items-center justify-center gap-1 text-[#A0A0A0] hover:text-white transition-colors group">
				<div class="p-1.5 rounded-full group-active:bg-white/10 group-active:scale-90 transition-all">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
					</svg>
				</div>
				<span class="font-bold text-[11px] leading-none text-[#A0A0A0] group-hover:text-white">{comments}</span>
			</button>
			
			<!-- Repost -->
			<button class="flex flex-col items-center justify-center gap-1 text-[#A0A0A0] hover:text-[#22d3ee] transition-colors group">
				<div class="p-1.5 rounded-full group-active:bg-[#22d3ee]/10 group-active:scale-90 transition-all">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<polyline points="17 1 21 5 17 9" />
						<path d="M3 11V9a4 4 0 0 1 4-4h14" />
						<polyline points="7 23 3 19 7 15" />
						<path d="M21 13v2a4 4 0 0 1-4 4H3" />
					</svg>
				</div>
				<span class="font-bold text-[11px] leading-none text-[#A0A0A0] group-hover:text-[#22d3ee]">12</span>
			</button>

			<!-- Share -->
			<button class="flex flex-col items-center justify-center gap-1 text-[#A0A0A0] hover:text-white transition-colors group">
				<div class="p-1.5 rounded-full group-active:bg-white/10 group-active:scale-90 transition-all">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<line x1="22" y1="2" x2="11" y2="13" />
						<polygon points="22 2 15 22 11 13 2 9 22 2" />
					</svg>
				</div>
			</button>
		</div>
		
		<div class="flex items-center gap-2">
			<!-- Bookmark -->
			<button class="flex flex-col items-center justify-center gap-1 text-[#A0A0A0] hover:text-[#b8ff3c] transition-colors group">
				<div class="p-1.5 rounded-full group-active:bg-[#b8ff3c]/10 group-active:scale-90 transition-all">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
					</svg>
				</div>
			</button>
		</div>
	</div>
</article>
