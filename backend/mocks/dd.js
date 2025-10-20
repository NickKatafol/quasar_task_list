let dd = 
	{
		id: '4',
		name: 'Financial Records',
		subHeading: 'Provide details of financial transactions',
		requiresSubmit: true,
		status: 'open',
		fields: [
			{
				id: '2-6',
				type: 'paragraph',
				content: 'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Quis praesentium cumque magnam odio iure quidem, quod illum numquam possimus obcaecati commodi minima assumenda consectetur culpa fuga nulla ullam. In, libero. ',
				size: {
					lg: 12,
					md: 12,
					sm: 12,
					xs: 12,
				},
			},
			{
				id: '2-7',
				type: 'paragraph',
				content: 'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Quis praesentium cumque magnam odio iure quidem, quod illum numquam possimus obcaecati commodi minima assumenda consectetur culpa fuga nulla ullam. In, libero. ',
				size: {
					lg: 12,
					md: 12,
					sm: 12,
					xs: 12,
				},
			},
			{
				id: '4-1',
				type: 'inputText',
				label: 'bank address line 1',
				optional: false,
				validation: {
					min: 3,
					max: 300,
				},

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-2',
				type: 'inputText',
				label: 'bank address line 2',
				optional: false,
				validation: {
					min: 3,
					max: 300,
				},

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-3',
				type: 'inputText',
				label: 'bank address line 3',
				optional: false,
				validation: {
					min: 3,
					max: 300,
				},

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-4',
				type: 'inputText',
				label: 'bank city',
				optional: false,
				validation: {
					min: 3,
					max: 300,
				},

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-5',
				type: 'inputSelect',
				label: 'bank country',
				optional: false,
				options: [
					{
						value: 'ie',
						label: 'Ireland',
					},
					{
						value: 'uk',
						label: 'United Kingdom',
					},
					{
						value: 'ro',
						label: 'Romania',
					}
				],

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-6',
				type: 'inputDocument',
				label: 'copy of bill with address',
				optional: false,
				validation: {
					acceptType: 'pdf',
				},

				size: {
					lg: 6,
					md: 6,
					sm: 6,
					xs: 12,
				},
			},
			{
				id: '4-7',
				type: 'inputTextArea',
				label: 'additional information',
				optional: true,
				size: {
					lg: 12,
					md: 12,
					sm: 12,
					xs: 12,
				},
			}
		],
	}