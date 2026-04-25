import wave
import math
import struct

sample_rate = 44100.0
duration = 2.0 # seconds
file_name = r'd:\sahaaya\assets\sounds\siren.wav'

# Police siren goes from approx 600 Hz to 1200 Hz and back
freq_low = 600.0
freq_high = 1200.0
sweep_duration = 0.5 # 0.5 sec to go up, 0.5 sec to go down

wavef = wave.open(file_name, 'w')
wavef.setnchannels(1) # mono
wavef.setsampwidth(2) 
wavef.setframerate(sample_rate)

for i in range(int(sample_rate * duration)):
    t = i / sample_rate
    # Triangle wave for frequency modulation
    cycle_pos = (t % sweep_duration) / sweep_duration
    if (t % (sweep_duration * 2)) < sweep_duration:
        # going up
        current_freq = freq_low + (freq_high - freq_low) * cycle_pos
    else:
        # going down
        current_freq = freq_high - (freq_high - freq_low) * cycle_pos
    
    # Phase accumulation
    # For a continuously varying frequency, phase = integral of frequency
    # We approximate it by keeping track of the phase.
    # Actually, integral of triangle wave... let's just keep a running phase.
    pass

# Better approach: running phase
phase = 0.0
for i in range(int(sample_rate * duration)):
    t = i / sample_rate
    
    cycle_pos = (t % sweep_duration) / sweep_duration
    if (t % (sweep_duration * 2)) < sweep_duration:
        current_freq = freq_low + (freq_high - freq_low) * cycle_pos
    else:
        current_freq = freq_high - (freq_high - freq_low) * cycle_pos
        
    phase += 2.0 * math.pi * current_freq / sample_rate
    value = int(32767.0 * math.sin(phase))
    data = struct.pack('<h', value)
    wavef.writeframesraw(data)

wavef.close()
print("WAV file generated at", file_name)
