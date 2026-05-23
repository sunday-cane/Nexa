<script lang="ts">
	import { Menu, Rss, Search, Lock, Settings } from 'lucide-svelte';
	
	let { isCollapsed = $bindable(false) } = $props();
	
	const navItems = [
		{ id: 'feed', label: 'Feed', icon: Rss, active: true },
		{ id: 'explore', label: 'Explore', icon: Search, active: false },
		{ id: 'secrets', label: 'My Secrets', icon: Lock, active: false },
		{ id: 'settings', label: 'Settings', icon: Settings, active: false }
	];
</script>

<aside 
	class="hidden md:flex flex-col border-r border-[#39FF14]/20 bg-[#000000] h-screen transition-all duration-300 ease-in-out sticky top-0 overflow-hidden shrink-0 {isCollapsed ? 'w-20' : 'w-64'} py-6 px-4"
>
	<!-- Header / Logo Area -->
	<div class="flex items-center mb-10 h-10 {isCollapsed ? 'justify-center' : 'justify-between'} overflow-hidden">
		{#if !isCollapsed}
			<div class="flex items-center gap-2 whitespace-nowrap transition-opacity duration-300">
				<h1 class="text-3xl font-black text-white tracking-wider uppercase">Nexa</h1>
			</div>
		{/if}
		<button 
			onclick={() => isCollapsed = !isCollapsed} 
			class="text-[#39FF14] hover:bg-[#39FF14]/10 p-2 rounded-md transition-colors shrink-0"
			aria-label="Toggle Sidebar"
		>
			<Menu size={24} />
		</button>
	</div>

	<!-- Navigation Links -->
	<nav class="flex flex-col gap-2">
		{#each navItems as item}
			<a 
				href="#{item.id}" 
				class="group flex items-center gap-4 p-3 rounded-md transition-all duration-200 
				{item.active ? 'text-[#39FF14] bg-[#39FF14]/5 border-l-4 border-[#39FF14]' : 'text-[#A0A0A0] hover:text-white hover:bg-white/5 border-l-4 border-transparent'}"
				title={isCollapsed ? item.label : undefined}
			>
				<div class="shrink-0">
					<item.icon size={22} class={item.active ? 'text-[#39FF14]' : 'text-[#A0A0A0] group-hover:text-white transition-colors'} />
				</div>
				
				{#if !isCollapsed}
					<span class="font-medium text-lg whitespace-nowrap transition-opacity duration-300">
						{item.label}
					</span>
				{/if}
			</a>
		{/each}
	</nav>
</aside>
