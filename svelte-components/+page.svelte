<script lang="ts">
	import Composer from './Composer.svelte';
	import PostCard from './PostCard.svelte';
	import { Search, Bell, User } from 'lucide-svelte';
</script>

<div class="flex flex-col w-full">
	
	<!-- Top Bar -->
	<header class="flex items-center justify-between mb-8 pb-4 border-b border-[#39FF14]/20">
		<div class="flex-1">
			<!-- Only show if logo is not in sidebar, but per requirements we added it to sidebar. 
			     Adding the top search bar shown in the screenshot -->
			<div class="relative max-w-md w-full">
				<Search class="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
				<input 
					type="text" 
					placeholder="Search Whispers..." 
					class="w-full bg-transparent border border-[#39FF14]/30 rounded-md py-2 pl-10 pr-4 text-white placeholder-[#A0A0A0] focus:outline-none focus:border-[#39FF14] transition-colors"
				/>
			</div>
		</div>
		
		<div class="flex items-center gap-4">
			<button class="relative text-[#A0A0A0] hover:text-[#39FF14] transition-colors">
				<Bell size={24} />
				<span class="absolute top-0 right-0 w-2.5 h-2.5 bg-[#39FF14] rounded-full border-2 border-black"></span>
			</button>
			<button class="text-[#A0A0A0] hover:text-[#39FF14] transition-colors border border-[#A0A0A0] hover:border-[#39FF14] rounded-full p-1">
				<User size={24} />
			</button>
		</div>
	</header>

	<Composer />
	
	<div class="flex flex-col gap-2">
		<PostCard 
			userId="User // @0x8f...21"
			time="4h"
			content="Dar vibes. #MarketLife"
			likes="1.2k"
			comments="432"
			hasMedia={true}
			isVideo={false}
		/>
		
		<PostCard 
			userId="User // @0xa2...9b"
			time="4h"
			content="Just moved to Mbezi Beach... Enjoying the complete anonymity of NEXA. Zero trace, full freedom."
			likes="892"
			comments="156"
			hasMedia={true}
			isVideo={true}
		/>
	</div>
</div>
