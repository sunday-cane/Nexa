<script lang="ts">
	import { onMount } from 'svelte';
	
	let { isVisible = $bindable(false) } = $props();
	
	let expiryValue = $state(20);
	
	function close() {
		isVisible = false;
	}
</script>

{#if isVisible}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="absolute z-50 mt-2 right-0 w-64 bg-black border border-[#39FF14]/40 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.8)] p-4 shadow-xl">
		<div class="flex justify-between items-center mb-4">
			<h3 class="text-white text-sm font-medium">Select an expiry time:</h3>
		</div>
		
		<div class="mb-4">
			<input 
				type="range" 
				min="1" 
				max="100" 
				bind:value={expiryValue}
				class="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#39FF14]"
			/>
		</div>
		
		<div class="flex justify-between items-center text-xs">
			<span class="text-[#A0A0A0]">Countdown: {expiryValue}</span>
			<span class="text-[#A0A0A0] font-mono">(00:10:49)</span>
		</div>
		
		<!-- Optional: Click outside to close could be implemented with a window listener -->
	</div>
{/if}

<style>
	/* Custom slider styling for webkit */
	input[type=range]::-webkit-slider-thumb {
		appearance: none;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #ffffff;
		cursor: pointer;
		border: 2px solid #39FF14;
	}
	input[type=range]::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #ffffff;
		cursor: pointer;
		border: 2px solid #39FF14;
	}
</style>
