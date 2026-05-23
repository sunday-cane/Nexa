<script lang="ts">
	import SidebarLeft from './SidebarLeft.svelte';
	import SidebarRight from './SidebarRight.svelte';
	import { Menu, X, Rss, Search, Lock, Settings } from 'lucide-svelte';
	
	let { children } = $props();
	let mobileMenuOpen = $state(false);
</script>

<div class="min-h-screen bg-[#000000] text-white flex flex-col md:flex-row font-sans selection:bg-[#39FF14] selection:text-black relative pb-16 md:pb-0">
	<!-- Mobile Top Bar -->
	<div class="md:hidden flex items-center justify-between p-4 border-b border-[#39FF14]/20 bg-[#000000] sticky top-0 z-50">
		<h1 class="text-2xl font-black text-white tracking-wider uppercase">Nexa</h1>
		<button 
			onclick={() => mobileMenuOpen = !mobileMenuOpen}
			class="text-[#39FF14] hover:bg-[#39FF14]/10 p-2 rounded-md transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
		>
			{#if mobileMenuOpen}
				<X size={28} />
			{:else}
				<Menu size={28} />
			{/if}
		</button>
	</div>

	<!-- Mobile Dropdown Menu -->
	{#if mobileMenuOpen}
		<nav class="md:hidden flex flex-col bg-[#050505] border-b border-[#39FF14]/20 absolute w-full z-40 top-[76px] shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
			<a href="#feed" class="flex items-center gap-4 p-4 text-[#39FF14] bg-[#39FF14]/5 border-l-4 border-[#39FF14] min-h-[44px]" onclick={() => mobileMenuOpen = false}>
				<Rss size={22} /> <span class="font-medium text-lg">Feed</span>
			</a>
			<a href="#explore" class="flex items-center gap-4 p-4 text-[#A0A0A0] hover:text-white border-l-4 border-transparent min-h-[44px]" onclick={() => mobileMenuOpen = false}>
				<Search size={22} /> <span class="font-medium text-lg">Explore</span>
			</a>
			<a href="#secrets" class="flex items-center gap-4 p-4 text-[#A0A0A0] hover:text-white border-l-4 border-transparent min-h-[44px]" onclick={() => mobileMenuOpen = false}>
				<Lock size={22} /> <span class="font-medium text-lg">My Secrets</span>
			</a>
		</nav>
	{/if}

	<!-- Left Sidebar -->
	<SidebarLeft />
	
	<!-- Main Feed Area -->
	<main class="flex-1 flex justify-center w-full min-w-0 overflow-y-auto h-screen scrollbar-hide">
		<div class="w-full max-w-2xl p-4 md:p-8">
			{@render children()}
		</div>
	</main>
	
	<!-- Right Sidebar -->
	<SidebarRight />

	<!-- Mobile Bottom Navigation Bar -->
	<div class="md:hidden fixed bottom-0 w-full bg-[#050505] border-t border-[#39FF14]/20 flex justify-around items-center p-2 z-50 pb-safe">
		<a href="#feed" class="p-3 text-[#39FF14] flex flex-col items-center gap-1 min-h-[44px] min-w-[44px]">
			<Rss size={20} />
			<span class="text-[10px] uppercase tracking-widest">Feed</span>
		</a>
		<a href="#explore" class="p-3 text-[#A0A0A0] hover:text-[#39FF14] flex flex-col items-center gap-1 min-h-[44px] min-w-[44px] transition-colors">
			<Search size={20} />
			<span class="text-[10px] uppercase tracking-widest">Explore</span>
		</a>
		<a href="#settings" class="p-3 text-[#A0A0A0] hover:text-[#39FF14] flex flex-col items-center gap-1 min-h-[44px] min-w-[44px] transition-colors">
			<Settings size={20} />
			<span class="text-[10px] uppercase tracking-widest">Settings</span>
		</a>
	</div>
</div>

<style>
	/* Utility to hide scrollbar but keep functionality */
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
