<script lang="ts">
	import { Camera, Film, Plus } from 'lucide-svelte';
</script>

<div class="bg-[#050505] border border-[#39FF14] rounded-lg p-4 mb-8 shadow-[0_0_15px_rgba(57,255,20,0.1)]">
	<textarea 
		class="w-full bg-transparent text-white text-lg placeholder-[#A0A0A0] outline-none resize-none min-h-[60px] p-2 md:p-3"
		placeholder="Share a deep thought, picture, or video..."
	></textarea>
	
	<div class="flex items-center justify-between mt-4">
		<div class="flex items-center gap-3">
			<button class="text-[#39FF14] hover:bg-[#39FF14]/10 p-2 rounded-md transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Add Photo">
				<Camera size={24} />
			</button>
			<button class="text-[#39FF14] hover:bg-[#39FF14]/10 p-2 rounded-md transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Add Video">
				<Film size={24} />
			</button>
		</div>
		
		<button class="flex items-center gap-2 bg-[#39FF14] hover:bg-[#2CE00F] text-black font-bold px-4 py-2 rounded-md transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.5)] min-h-[44px]">
			<Plus size={18} />
			<span>New Whisper</span>
		</button>
	</div>
</div>
