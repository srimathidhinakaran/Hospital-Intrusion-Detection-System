import time
import random
from detect_attack import detect_traffic

print('Monitoring Network Traffic...')

while True:
    flow_duration = random.randint(1000, 1500000)
    total_fwd_packets = random.randint(1, 5000)
    total_length_fwd_packets = random.randint(100, 500000)

    print('Packet Captured')
    detect_traffic(flow_duration, total_fwd_packets, total_length_fwd_packets)

    time.sleep(3)
