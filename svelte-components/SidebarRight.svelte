<script lang="ts">
	import SetExpiryModal from './SetExpiryModal.svelte';
	
	let isModalOpen = $state(false);
	
	const statuses = [
		{ color: 'bg-purple-500', name: '0xa6...1d', status: 'Mbezi Walk' },
		{ color: 'bg-yellow-500', name: '0xc1...5a', status: 'Now Listening' },
		{ color: 'bg-blue-500', name: '0xb2...9c', status: 'Coding Session' },
		{ color: 'bg-green-500', name: '0xd4...2e', status: 'Coffee Break' }
	];
</script>

<aside class="flex flex-col gap-6 w-80 shrink-0 py-6 px-4 hidden lg:flex">
	
	<!-- Community Manifest -->
	<div class="border border-[#39FF14]/30 rounded-lg p-4 bg-[#050505]">
		<h2 class="text-[#39FF14] font-bold text-lg mb-3">Community Manifest</h2>
		<ul class="text-white space-y-2 text-sm">
			<li class="flex items-center gap-2 before:content-['-'] before:text-[#39FF14]">
				Zero-Knowledge Crypto
			</li>
			<li class="flex items-center gap-2 before:content-['-'] before:text-[#39FF14]">
				Self-Moderating
			</li>
			<li class="flex items-center gap-2 before:content-['-'] before:text-[#39FF14]">
				Anti-Surveillance Promise
			</li>
		</ul>
	</div>

	<!-- My Safety Tools -->
	<div class="border border-[#39FF14]/30 rounded-lg p-4 bg-[#050505]">
		<h2 class="text-[#39FF14] font-bold text-lg mb-3">My Safety Tools</h2>
		<div class="flex flex-col gap-3 relative">
			<button class="w-full py-2 px-4 rounded-md border border-[#39FF14]/50 text-[#39FF14] hover:bg-[#39FF14]/10 transition-colors text-sm font-medium">
				Report Content
			</button>
			
			<div class="relative">
				<button 
					onclick={() => isModalOpen = !isModalOpen}
					class="w-full py-2 px-4 rounded-md bg-[#39FF14] hover:bg-[#2CE00F] text-black transition-all text-sm font-bold shadow-[0_0_10px_rgba(57,255,20,0.2)]"
				>
					Set Post Expiry (24h/1w/∞)
				</button>
				
				<SetExpiryModal bind:isVisible={isModalOpen} />
			</div>
		</div>
	</div>

	<!-- Live Statuses -->
	<div class="border border-[#39FF14]/30 rounded-lg p-4 bg-[#050505]">
		<h2 class="text-[#39FF14] font-bold text-lg mb-4">Live Statuses</h2>
		<div class="flex flex-col gap-4">
			{#each statuses as status}
				<div class="flex items-center gap-3">
					<div class="w-8 h-8 rounded-full {status.color} border border-white/20 shrink-0 flex items-center justify-center">
						<span class="text-xs text-white/50">👤</span>
					</div>
					<div class="flex flex-col">
						<span class="text-white text-sm font-mono">{status.name}</span>
						<span class="text-[#A0A0A0] text-xs">( {status.status} )</span>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Trending Whispers -->
	<div class="border border-[#39FF14]/30 rounded-lg p-4 bg-[#050505]">
		<h2 class="text-[#39FF14] font-bold text-lg mb-3">Trending Whispers</h2>
		<div class="flex flex-col gap-2">
			<a href="#" class="text-[#A0A0A0] hover:text-[#39FF14] text-sm transition-colors block">#MarketLife</a>
			<a href="#" class="text-[#A0A0A0] hover:text-[#39FF14] text-sm transition-colors block">#ZeroDay</a>
			<a href="#" class="text-[#A0A0A0] hover:text-[#39FF14] text-sm transition-colors block">#DarEsSalaam</a>
		</div>
	</div>
</aside>
