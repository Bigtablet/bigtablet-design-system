import { Tab, TabList, TabPanel, Tabs } from "@bigtablet/design-system";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Tabs key={size} size={size} defaultValue="info">
					<TabList aria-label={`상품 ${size}`}>
						<Tab value="info">정보</Tab>
						<Tab value="reviews">후기</Tab>
					</TabList>
					<TabPanel value="info">{size} 크기 탭</TabPanel>
					<TabPanel value="reviews">후기 128개</TabPanel>
				</Tabs>
			))}
		</div>
	);
}
